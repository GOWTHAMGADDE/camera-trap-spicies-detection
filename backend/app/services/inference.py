import time
import logging
from pathlib import Path
from typing import List, Dict, Any, Tuple, Optional
import cv2
import numpy as np
from PIL import Image
from ultralytics import YOLO
from backend.app.core.config import settings

logger = logging.getLogger(__name__)

ANIMAL_LABELS = frozenset("""
    bird cat dog horse sheep cow elephant bear zebra giraffe tiger leopard cheetah lion
    wild_boar spotted_deer fox wolf brown_bear black_bear hyena bison rhinoceros
    hippopotamus kangaroo coyote jackal
""".split())

class ModelInferenceService:
    _instance: Optional["ModelInferenceService"] = None
    _model: Optional[YOLO] = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(ModelInferenceService, cls).__new__(cls)
            cls._instance._load_model()
        return cls._instance

    def _load_model(self):
        mpath = settings.MODEL_PATH
        if not mpath.exists():
            logger.warning(f"Model path {mpath} does not exist. Using fallback pretrained weights.")
            mpath = "yolov8n.pt"
        logger.info(f"Loading YOLO model into memory from: {mpath}")
        self._model = YOLO(str(mpath))
        self.class_names = {i: name for i, name in self._model.names.items() if name in ANIMAL_LABELS}
        logger.info(f"YOLO model ready with {len(self.class_names)} classes.")

    def run_detection(
        self,
        image_path: Path,
        conf_threshold: float = settings.DEFAULT_CONF_THRESHOLD,
        iou_threshold: float = settings.DEFAULT_IOU_THRESHOLD,
        output_annotated_dir: Optional[Path] = None
    ) -> Tuple[List[Dict[str, Any]], str, float]:
        """
        Runs single image inference, draws bounding boxes, labels with confidence,
        and saves annotated image. Returns list of detections, annotated image relative url, and latency ms.
        """
        start_time = time.time()
        results = self._model.predict(
            source=str(image_path),
            classes=list(self.class_names),
            conf=conf_threshold,
            iou=iou_threshold,
            save=False,
            verbose=False
        )
        duration_ms = (time.time() - start_time) * 1000.0

        detections = []
        result = results[0]
        boxes = result.boxes

        # Read image with OpenCV for custom clear annotation
        img_bgr = cv2.imread(str(image_path))
        if img_bgr is None:
            # Fallback PIL
            img_bgr = np.array(Image.open(image_path).convert("RGB"))[:, :, ::-1]

        h, w, _ = img_bgr.shape

        color_palette = [
            (34, 197, 94),   # Green
            (59, 130, 246),  # Blue
            (249, 115, 22),  # Orange
            (168, 85, 247),  # Purple
            (236, 72, 153),  # Pink
            (20, 184, 166)   # Teal
        ]

        if boxes is not None and len(boxes) > 0:
            for box in boxes:
                xyxy = box.xyxy[0].cpu().numpy()
                x1, y1, x2, y2 = float(xyxy[0]), float(xyxy[1]), float(xyxy[2]), float(xyxy[3])
                conf = float(box.conf[0].cpu().numpy())
                cls_id = int(box.cls[0].cpu().numpy())
                species_name = self.class_names.get(cls_id, f"species_{cls_id}")

                detections.append({
                    "species": species_name,
                    "class_id": cls_id,
                    "confidence": round(conf, 4),
                    "bbox": {
                        "x1": round(x1, 2),
                        "y1": round(y1, 2),
                        "x2": round(x2, 2),
                        "y2": round(y2, 2)
                    }
                })

                # Visual annotation
                color = color_palette[cls_id % len(color_palette)]
                ix1, iy1, ix2, iy2 = int(x1), int(y1), int(x2), int(y2)
                cv2.rectangle(img_bgr, (ix1, iy1), (ix2, iy2), color, 3)

                label_text = f"{species_name.capitalize()} {conf * 100:.1f}%"
                font = cv2.FONT_HERSHEY_SIMPLEX
                font_scale = 0.6
                thickness = 2
                (tw, th), baseline = cv2.getTextSize(label_text, font, font_scale, thickness)

                # Label background rectangle
                cv2.rectangle(img_bgr, (ix1, iy1 - th - 10), (ix1 + tw + 6, iy1), color, -1)
                cv2.putText(img_bgr, label_text, (ix1 + 3, iy1 - 5), font, font_scale, (255, 255, 255), thickness, cv2.LINE_AA)

        # Save annotated image
        target_dir = output_annotated_dir or settings.UPLOAD_DIR
        target_dir.mkdir(parents=True, exist_ok=True)
        annotated_filename = f"annotated_{image_path.name}"
        annotated_path = target_dir / annotated_filename
        cv2.imwrite(str(annotated_path), img_bgr)

        relative_url = f"/api/static/predictions/{annotated_filename}"
        return detections, relative_url, round(duration_ms, 2)

    def get_registered_classes(self) -> Dict[int, str]:
        return self.class_names


inference_service = ModelInferenceService()
