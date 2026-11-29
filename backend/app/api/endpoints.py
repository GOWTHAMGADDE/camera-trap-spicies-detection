import io
import csv
import uuid
import shutil
from pathlib import Path
from typing import List, Optional
from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import func, desc

from backend.app.core.config import settings
from backend.app.database.session import get_db
from backend.app.models.entities import Detection, AnimalObservation, Species
from backend.app.schemas.detection import (
    DetectionResponse,
    BatchDetectionResponse,
    DashboardStatistics,
    SpeciesStat
)
from backend.app.services.inference import inference_service

router = APIRouter()


def validate_uploaded_image(file: UploadFile) -> str:
    filename = Path(file.filename or "").name
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '{ext}'. Allowed: {', '.join(sorted(settings.ALLOWED_EXTENSIONS))}"
        )
    return filename


def _save_detection_record(
    db: Session,
    filename: str,
    temp_path: Path,
    detections: list,
    annotated_url: str,
    duration_ms: float,
) -> Detection:
    """Persist a Detection, its AnimalObservations, and update Species summary counts."""
    db_detection = Detection(
        filename=filename,
        original_image_path=str(temp_path),
        annotated_image_path=annotated_url,
        processing_status="completed",
        processing_duration_ms=duration_ms,
        total_animals=len(detections)
    )
    db.add(db_detection)
    db.commit()
    db.refresh(db_detection)

    for det in detections:
        obs = AnimalObservation(
            detection_id=db_detection.id,
            species_name=det["species"],
            class_id=det["class_id"],
            confidence=det["confidence"],
            bbox_x1=det["bbox"]["x1"],
            bbox_y1=det["bbox"]["y1"],
            bbox_x2=det["bbox"]["x2"],
            bbox_y2=det["bbox"]["y2"]
        )
        db.add(obs)

        spec_entry = db.query(Species).filter(Species.species_name == det["species"]).first()
        if not spec_entry:
            spec_entry = Species(
                species_name=det["species"],
                class_id=det["class_id"],
                total_detection_count=1,
                average_confidence=det["confidence"]
            )
            db.add(spec_entry)
        else:
            new_cnt = spec_entry.total_detection_count + 1
            spec_entry.average_confidence = (
                (spec_entry.average_confidence * spec_entry.total_detection_count) + det["confidence"]
            ) / new_cnt
            spec_entry.total_detection_count = new_cnt

    db.commit()
    return db_detection


@router.post("/detect", response_model=DetectionResponse)
async def detect_single_image(
    file: UploadFile = File(...),
    conf_threshold: float = Form(settings.DEFAULT_CONF_THRESHOLD),
    iou_threshold: float = Form(settings.DEFAULT_IOU_THRESHOLD),
    db: Session = Depends(get_db)
):
    filename = validate_uploaded_image(file)

    unique_id = uuid.uuid4().hex[:8]
    temp_path = settings.UPLOAD_DIR / f"{unique_id}_{filename}"

    with open(temp_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    try:
        detections, annotated_url, duration_ms = inference_service.run_detection(
            image_path=temp_path,
            conf_threshold=conf_threshold,
            iou_threshold=iou_threshold
        )
    except ValueError as exc:
        temp_path.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        temp_path.unlink(missing_ok=True)
        raise HTTPException(status_code=500, detail=f"Inference failed: {str(exc)}") from exc

    db_detection = _save_detection_record(
        db=db,
        filename=filename,
        temp_path=temp_path,
        detections=detections,
        annotated_url=annotated_url,
        duration_ms=duration_ms,
    )

    return DetectionResponse(
        id=db_detection.id,
        filename=filename,
        status="success",
        total_detections=len(detections),
        processing_duration_ms=duration_ms,
        detections=detections,
        annotated_image_url=annotated_url,
        upload_timestamp=db_detection.upload_timestamp
    )


@router.post("/detect/batch", response_model=BatchDetectionResponse)
async def detect_batch_images(
    files: List[UploadFile] = File(...),
    conf_threshold: float = Form(settings.DEFAULT_CONF_THRESHOLD),
    iou_threshold: float = Form(settings.DEFAULT_IOU_THRESHOLD),
    db: Session = Depends(get_db)
):
    results = []
    successful = 0
    failed = 0
    total_animals = 0

    for file in files:
        temp_path: Optional[Path] = None
        fallback_name = Path(file.filename or "unknown").name
        try:
            filename = validate_uploaded_image(file)
            unique_id = uuid.uuid4().hex[:8]
            temp_path = settings.UPLOAD_DIR / f"{unique_id}_{filename}"

            with open(temp_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)

            detections, annotated_url, duration_ms = inference_service.run_detection(
                image_path=temp_path,
                conf_threshold=conf_threshold,
                iou_threshold=iou_threshold
            )

            db_detection = _save_detection_record(
                db=db,
                filename=filename,
                temp_path=temp_path,
                detections=detections,
                annotated_url=annotated_url,
                duration_ms=duration_ms,
            )

            results.append(DetectionResponse(
                id=db_detection.id,
                filename=filename,
                status="success",
                total_detections=len(detections),
                processing_duration_ms=duration_ms,
                detections=detections,
                annotated_image_url=annotated_url,
                upload_timestamp=db_detection.upload_timestamp
            ))
            successful += 1
            total_animals += len(detections)
        except HTTPException as exc:
            if temp_path is not None:
                temp_path.unlink(missing_ok=True)
            failed += 1
            results.append(DetectionResponse(
                id=None,
                filename=fallback_name,
                status=f"error: {exc.detail}",
                total_detections=0,
                processing_duration_ms=0.0,
                detections=[]
            ))
        except Exception as exc:
            if temp_path is not None:
                temp_path.unlink(missing_ok=True)
            failed += 1
            results.append(DetectionResponse(
                id=None,
                filename=fallback_name,
                status=f"error: {str(exc)}",
                total_detections=0,
                processing_duration_ms=0.0,
                detections=[]
            ))

    return BatchDetectionResponse(
        total_files=len(files),
        successful=successful,
        failed=failed,
        total_animals_detected=total_animals,
        results=results
    )


def animal_frame(frame: Detection):
    observations = [
        {"id": o.id, "species": o.species_name, "class_id": o.class_id,
         "confidence": o.confidence,
         "bbox": {"x1": o.bbox_x1, "y1": o.bbox_y1, "x2": o.bbox_x2, "y2": o.bbox_y2}}
        for o in frame.observations
    ]
    return {
        "id": frame.id, "filename": frame.filename, "status": "success",
        "annotated_image_url": frame.annotated_image_path,
        "total_detections": len(observations), "processing_duration_ms": frame.processing_duration_ms,
        "upload_timestamp": frame.upload_timestamp, "detections": observations
    }


@router.get("/detections")
def get_detections_history(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    species: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Detection).order_by(desc(Detection.upload_timestamp))
    if species:
        query = query.join(Detection.observations).filter(AnimalObservation.species_name == species).distinct()

    total = query.count()
    items = query.offset(skip).limit(limit).all()

    return {"total": total, "items": [animal_frame(item) for item in items]}


@router.get("/detections/{id}")
def get_detection_by_id(id: int, db: Session = Depends(get_db)):
    det = db.query(Detection).filter(Detection.id == id).first()
    if not det:
        raise HTTPException(status_code=404, detail="Detection record not found")
    
    return animal_frame(det)


@router.get("/statistics")
def get_dashboard_statistics(db: Session = Depends(get_db)):
    total_images = db.query(Detection).count()
    total_animals = db.query(AnimalObservation).count()
    unique_species = db.query(func.count(func.distinct(AnimalObservation.species_name))).scalar() or 0
    avg_conf = db.query(func.avg(AnimalObservation.confidence)).scalar() or 0.0

    # Species breakdown
    species_counts = (
        db.query(
            AnimalObservation.species_name,
            AnimalObservation.class_id,
            func.count(AnimalObservation.id).label("count"),
            func.avg(AnimalObservation.confidence).label("avg_conf")
        )
        .group_by(AnimalObservation.species_name, AnimalObservation.class_id)
        .order_by(desc("count"))
        .all()
    )

    species_distribution = [
        {
            "species_name": sc.species_name,
            "class_id": sc.class_id,
            "count": sc.count,
            "average_confidence": round(float(sc.avg_conf or 0.0), 3)
        } for sc in species_counts
    ]

    # Recent 5 detections
    recent = db.query(Detection).order_by(desc(Detection.upload_timestamp)).limit(5).all()
    recent_formatted = [animal_frame(frame) for frame in recent]

    return {
        "total_images_analyzed": total_images,
        "total_animals_detected": total_animals,
        "total_unique_species": unique_species,
        "average_confidence": round(float(avg_conf), 3),
        "species_distribution": species_distribution,
        "recent_detections": recent_formatted
    }


@router.get("/species")
def get_species_list(db: Session = Depends(get_db)):
    registered = inference_service.get_registered_classes()
    counts = dict(
        db.query(AnimalObservation.species_name, func.count(AnimalObservation.id))
        .group_by(AnimalObservation.species_name)
        .all()
    )

    result = []
    for cls_id, name in registered.items():
        result.append({
            "class_id": cls_id,
            "species_name": name,
            "observations_count": counts.get(name, 0)
        })

    return sorted(result, key=lambda x: x["observations_count"], reverse=True)


@router.get("/export/csv")
def export_observations_csv(db: Session = Depends(get_db)):
    observations = (
        db.query(
            AnimalObservation.id,
            Detection.filename,
            AnimalObservation.species_name,
            AnimalObservation.confidence,
            AnimalObservation.bbox_x1,
            AnimalObservation.bbox_y1,
            AnimalObservation.bbox_x2,
            AnimalObservation.bbox_y2,
            AnimalObservation.created_at
        )
        .join(Detection, AnimalObservation.detection_id == Detection.id)
        .order_by(desc(AnimalObservation.created_at))
        .all()
    )

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "observation_id", "image_filename", "species_name", "confidence",
        "bbox_x1", "bbox_y1", "bbox_x2", "bbox_y2", "timestamp"
    ])

    for obs in observations:
        writer.writerow([
            obs[0], obs[1], obs[2], f"{obs[3]:.4f}",
            obs[4], obs[5], obs[6], obs[7], obs[8].isoformat() if obs[8] else ""
        ])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=ctsd_wildlife_observations.csv"}
    )
