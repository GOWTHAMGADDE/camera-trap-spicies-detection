"""
Model Evaluation and Metrics Verification for CTSD.
Runs the trained YOLOv8 model on the independent test dataset split,
calculating mAP@0.5, mAP@0.5:0.95, per-class Precision and Recall,
Inference latency, and exporting graphs and an evaluation report.
"""

import os
import sys
import time
import json
import logging
from pathlib import Path
from typing import Dict, Any
import numpy as np
import matplotlib.pyplot as plt
from ultralytics import YOLO

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)


def evaluate_model(
    model_path: str = "models/best.pt",
    data_yaml: str = "dataset/data.yaml",
    split: str = "test",
    output_report_path: str = "outputs/reports/evaluation_report.md"
) -> Dict[str, Any]:
    """
    Evaluates the model checkpoint against the test dataset partition.
    """
    mpath = Path(model_path)
    if not mpath.exists():
        raise FileNotFoundError(f"Model checkpoint not found: {mpath}")

    logger.info(f"Loading trained weights from {mpath}...")
    model = YOLO(str(mpath))

    # Run validation on the chosen split
    logger.info(f"Executing evaluation on split='{split}' using {data_yaml}...")
    metrics = model.val(data=data_yaml, split=split, plots=True, save_json=True)

    # Extract metrics
    map50 = float(metrics.box.map50)
    map50_95 = float(metrics.box.map)
    precision = float(metrics.box.mp)
    recall = float(metrics.box.mr)
    f1 = (2 * precision * recall) / (precision + recall) if (precision + recall) > 0 else 0.0

    # Benchmark inference speed (ms per image)
    speed_info = metrics.speed
    preprocess_ms = speed_info.get("preprocess", 0.0)
    inference_ms = speed_info.get("inference", 0.0)
    postprocess_ms = speed_info.get("postprocess", 0.0)
    total_ms = preprocess_ms + inference_ms + postprocess_ms
    fps = 1000.0 / total_ms if total_ms > 0 else 0.0

    eval_data = {
        "model": str(mpath),
        "split": split,
        "mAP50": round(map50, 4),
        "mAP50_95": round(map50_95, 4),
        "precision": round(precision, 4),
        "recall": round(recall, 4),
        "f1_score": round(f1, 4),
        "latency_ms": round(total_ms, 2),
        "fps": round(fps, 1),
        "classes": {}
    }

    # Extract per-class metrics
    class_names = model.names
    if hasattr(metrics.box, "maps") and metrics.box.maps is not None:
        for cls_id, cls_map in enumerate(metrics.box.maps):
            name = class_names.get(cls_id, f"class_{cls_id}")
            eval_data["classes"][name] = {
                "mAP50_95": round(float(cls_map), 4)
            }

    # Generate visual summary chart
    plot_evaluation_metrics(eval_data, "outputs/graphs/model_metrics.png")

    # Generate Markdown Evaluation Report
    generate_markdown_report(eval_data, output_report_path)

    logger.info("Evaluation complete. Metrics summary:")
    logger.info(f"  Precision: {precision:.4f} | Recall: {recall:.4f} | F1: {f1:.4f}")
    logger.info(f"  mAP@0.5: {map50:.4f} | mAP@0.5:0.95: {map50_95:.4f}")
    logger.info(f"  Inference Latency: {total_ms:.1f}ms (~{fps:.1f} FPS)")

    return eval_data


def plot_evaluation_metrics(eval_data: Dict[str, Any], output_path: str):
    """Generates bar chart comparing primary detection performance metrics."""
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    metrics_names = ["Precision", "Recall", "F1-Score", "mAP@0.5", "mAP@0.5:0.95"]
    values = [
        eval_data["precision"],
        eval_data["recall"],
        eval_data["f1_score"],
        eval_data["mAP50"],
        eval_data["mAP50_95"]
    ]

    plt.figure(figsize=(8, 5))
    bars = plt.bar(metrics_names, values, color=["#10B981", "#3B82F6", "#8B5CF6", "#F59E0B", "#EF4444"])
    plt.ylim(0, 1.1)
    plt.title("CTSD YOLOv8 Performance Metrics (Test Set)", fontsize=13, fontweight="bold", pad=15)
    plt.ylabel("Score", fontsize=11)
    plt.grid(axis="y", linestyle="--", alpha=0.5)

    for bar in bars:
        h = bar.get_height()
        plt.text(bar.get_x() + bar.get_width() / 2, h + 0.02, f"{h:.3f}", ha="center", va="bottom", fontsize=10, fontweight="bold")

    plt.tight_layout()
    plt.savefig(output_path, dpi=200)
    plt.close()


def generate_markdown_report(eval_data: Dict[str, Any], output_path: str):
    """Produces the academic evaluation report."""
    report_file = Path(output_path)
    report_file.parent.mkdir(parents=True, exist_ok=True)

    lines = [
        "# CTSD YOLOv8 Model Evaluation Report",
        f"**Evaluated Model Checkpoint:** `{eval_data['model']}`  ",
        f"**Evaluation Partition:** `{eval_data['split']}`",
        "",
        "## Overall Detection Performance",
        "| Metric | Value | Description |",
        "|---|---|---|",
        f"| **Precision (P)** | **{eval_data['precision']}** | Fraction of true wildlife detections out of all predicted detections |",
        f"| **Recall (R)** | **{eval_data['recall']}** | Fraction of ground truth animals successfully identified |",
        f"| **F1-Score** | **{eval_data['f1_score']}** | Harmonic mean of Precision and Recall |",
        f"| **mAP@0.5** | **{eval_data['mAP50']}** | Mean Average Precision at IoU threshold = 0.50 |",
        f"| **mAP@0.5:0.95** | **{eval_data['mAP50_95']}** | Average Precision averaged across IoU thresholds from 0.50 to 0.95 |",
        "",
        "## Real-time Inference Efficiency",
        f"- **End-to-End Latency:** `{eval_data['latency_ms']} ms` per image",
        f"- **Estimated Throughput:** `{eval_data['fps']} FPS`",
        "",
        "## Object Detection vs. Classification Metrics",
        "- **Classification:** Only measures if a species label matches an entire image.",
        "- **Object Detection:** Requires both correct class prediction AND spatial bounding box localization with sufficient Intersection over Union (IoU ≥ 0.50).",
        "",
        "## Per-Class Breakdown",
        "| Species Class | mAP@0.5:0.95 |",
        "|---|---|"
    ]

    for cname, cmetrics in eval_data.get("classes", {}).items():
        lines.append(f"| {cname} | {cmetrics.get('mAP50_95', 'N/A')} |")

    with open(report_file, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    logger.info(f"Evaluation report written to: {report_file}")


if __name__ == "__main__":
    mpath = sys.argv[1] if len(sys.argv) > 1 else "models/best.pt"
    evaluate_model(model_path=mpath)
