import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from backend.app.database.session import Base

class Detection(Base):
    __tablename__ = "detections"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    original_image_path = Column(String(512), nullable=False)
    annotated_image_path = Column(String(512), nullable=True)
    upload_timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    processing_status = Column(String(50), default="completed")
    processing_duration_ms = Column(Float, default=0.0)
    total_animals = Column(Integer, default=0)

    # Relationships
    observations = relationship("AnimalObservation", back_populates="detection", cascade="all, delete-orphan")


class AnimalObservation(Base):
    __tablename__ = "animal_observations"

    id = Column(Integer, primary_key=True, index=True)
    detection_id = Column(Integer, ForeignKey("detections.id", ondelete="CASCADE"), nullable=False)
    species_name = Column(String(100), index=True, nullable=False)
    class_id = Column(Integer, nullable=False)
    confidence = Column(Float, nullable=False)
    bbox_x1 = Column(Float, nullable=False)
    bbox_y1 = Column(Float, nullable=False)
    bbox_x2 = Column(Float, nullable=False)
    bbox_y2 = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    detection = relationship("Detection", back_populates="observations")


class Species(Base):
    __tablename__ = "species"

    id = Column(Integer, primary_key=True, index=True)
    species_name = Column(String(100), unique=True, index=True, nullable=False)
    class_id = Column(Integer, unique=True, nullable=False)
    total_detection_count = Column(Integer, default=0)
    average_confidence = Column(Float, default=0.0)
    last_detected_at = Column(DateTime, default=datetime.datetime.utcnow)
