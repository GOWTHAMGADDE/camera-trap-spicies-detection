"""
YOLOv8 Model Training Pipeline for CTSD (Camera Trap Species Detection).
Handles dataset registration, hyperparameter configuration, training execution,
validation loss monitoring, checkpointing, and saving 'models/best.pt'.
"""

import os
import sys
import argparse
import logging
from pathlib import Path
import torch
from ultralytics import YOLO

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)


def train_model(
    data_yaml: str = "dataset/data.yaml",
    model_name: str = "yolov8n.pt",
    epochs: int = 25,
    imgsz: int = 640,
    batch: int = 8,
    save_dir: str = "models",
    experiment_name: str = "ctsd_run",
    device: str = "cpu"
) -> str:
    """
    Executes YOLOv8 fine-tuning on camera-trap species dataset.
    """
    data_path = Path(data_yaml).resolve()
    if not data_path.exists():
        raise FileNotFoundError(f"Dataset config file not found: {data_path}")

    # Determine compute device
    if device == "auto":
        device = "0" if torch.cuda.is_available() else "cpu"
    logger.info(f"Target compute device: {device.upper()}")

    # Initialize YOLO model with pretrained weights
    logger.info(f"Initializing YOLO model from base weights: {model_name}")
    model = YOLO(model_name)

    # Output project directory
    project_dir = Path("outputs/training_runs")
    project_dir.mkdir(parents=True, exist_ok=True)

    logger.info(f"Beginning training for {epochs} epochs at imgsz={imgsz}, batch={batch}...")
    results = model.train(
        data=str(data_path),
        epochs=epochs,
        imgsz=imgsz,
        batch=batch,
        device=device,
        project=str(project_dir),
        name=experiment_name,
        save=True,
        save_period=5,
        plots=True,
        optimizer="AdamW",
        lr0=0.001,
        verbose=True
    )

    # Locate and copy best model
    trained_best = project_dir / experiment_name / "weights" / "best.pt"
    target_best = Path(save_dir) / "best.pt"
    target_best.parent.mkdir(parents=True, exist_ok=True)

    if trained_best.exists():
        import shutil
        shutil.copy2(trained_best, target_best)
        logger.info(f"Successfully saved best checkpoint to: {target_best}")
    else:
        logger.warning(f"Could not locate {trained_best}; checking latest checkpoint.")

    return str(target_best)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="CTSD YOLOv8 Training Script")
    parser.add_argument("--data", type=str, default="dataset/data.yaml", help="Path to data.yaml")
    parser.add_argument("--epochs", type=int, default=15, help="Number of training epochs")
    parser.add_argument("--batch", type=int, default=8, help="Batch size")
    parser.add_argument("--imgsz", type=int, default=640, help="Image size")
    parser.add_argument("--device", type=str, default="auto", help="Compute device (cpu, 0, auto)")
    args = parser.parse_args()

    train_model(
        data_yaml=args.data,
        epochs=args.epochs,
        batch=args.batch,
        imgsz=args.imgsz,
        device=args.device
    )
