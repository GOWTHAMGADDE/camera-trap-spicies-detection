from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class BoundingBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float

class AnimalObservationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: Optional[int] = None
    species: str
    class_id: int
    confidence: float
    bbox: BoundingBox

class DetectionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: Optional[int] = None
    filename: str
    status: str
    total_detections: int
    processing_duration_ms: float
    detections: List[AnimalObservationOut]
    annotated_image_url: Optional[str] = None
    upload_timestamp: Optional[datetime] = None

class BatchDetectionResponse(BaseModel):
    total_files: int
    successful: int
    failed: int
    total_animals_detected: int
    results: List[DetectionResponse]

class SpeciesStat(BaseModel):
    species_name: str
    class_id: int
    count: int
    average_confidence: float

class DashboardStatistics(BaseModel):
    total_images_analyzed: int
    total_animals_detected: int
    total_unique_species: int
    average_confidence: float
    species_distribution: List[SpeciesStat]
    recent_detections: List[DetectionResponse]
