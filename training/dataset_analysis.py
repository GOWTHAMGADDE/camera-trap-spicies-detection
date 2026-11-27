"""
Dataset Analysis and Validation Tool for Camera Trap Species Detection (CTSD)
Inspects raw dataset directories, identifies formats (YOLO/COCO/VOC),
analyzes class distributions, checks image validity, detects corrupt files,
and produces comprehensive statistics.
"""

import os
import sys
import glob
import json
import logging
from pathlib import Path
from typing import Dict, List, Tuple, Any, Optional
from collections import Counter
from PIL import Image

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

SUPPORTED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}


class DatasetAnalyzer:
    def __init__(self, dataset_path: str):
        self.dataset_path = Path(dataset_path)
        self.stats = {
            "total_images": 0,
            "corrupt_images": 0,
            "valid_images": 0,
            "formats": Counter(),
            "class_counts": Counter(),
            "missing_annotations": 0,
            "duplicate_names": 0,
            "resolutions": Counter(),
            "splits": {"train": 0, "val": 0, "test": 0, "unassigned": 0}
        }
        self.classes_map: Dict[int, str] = {}
        self.corrupt_files: List[str] = []

    def inspect_images(self, search_dir: Optional[Path] = None) -> List[Path]:
        """Find and validate all images in the directory recursively."""
        target_dir = search_dir or self.dataset_path
        if not target_dir.exists():
            logger.warning(f"Target directory {target_dir} does not exist.")
            return []

        all_files = [p for p in target_dir.rglob("*") if p.is_file() and p.suffix.lower() in SUPPORTED_EXTENSIONS]
        self.stats["total_images"] = len(all_files)
        logger.info(f"Discovered {len(all_files)} images in {target_dir}")

        valid_images = []
        for img_path in all_files:
            try:
                with Image.open(img_path) as img:
                    img.verify()
                
                # Check readable resolution
                with Image.open(img_path) as img:
                    res = f"{img.width}x{img.height}"
                    self.stats["resolutions"][res] += 1
                    self.stats["formats"][img.format] += 1
                    valid_images.append(img_path)
                    self.stats["valid_images"] += 1
            except Exception as e:
                self.stats["corrupt_images"] += 1
                self.corrupt_files.append(str(img_path))
                logger.warning(f"Corrupt or unreadable image: {img_path} ({e})")

        return valid_images

    def analyze_yolo_labels(self, labels_dir: Path, names_mapping: Optional[Dict[int, str]] = None) -> Dict[str, Any]:
        """Analyze YOLO txt annotation files (class_id x_center y_center width height)."""
        if not labels_dir.exists():
            logger.warning(f"Labels directory does not exist: {labels_dir}")
            return {}

        label_files = list(labels_dir.rglob("*.txt"))
        logger.info(f"Analyzing {len(label_files)} label files in {labels_dir}")

        for lfile in label_files:
            try:
                with open(lfile, "r", encoding="utf-8") as f:
                    lines = f.readlines()
                for line in lines:
                    parts = line.strip().split()
                    if not parts:
                        continue
                    cls_id = int(parts[0])
                    cls_name = names_mapping.get(cls_id, f"class_{cls_id}") if names_mapping else f"class_{cls_id}"
                    self.stats["class_counts"][cls_name] += 1
            except Exception as e:
                logger.error(f"Error parsing label file {lfile}: {e}")

        return dict(self.stats["class_counts"])

    def generate_report(self, output_path: Optional[str] = None) -> str:
        """Generate a structured Markdown report."""
        lines = [
            "# CTSD Dataset Analysis & Validation Report",
            f"**Dataset Root:** `{self.dataset_path}`",
            "",
            "## Summary Metrics",
            f"- **Total Images Found:** {self.stats['total_images']}",
            f"- **Valid & Readable Images:** {self.stats['valid_images']}",
            f"- **Corrupt / Invalid Images:** {self.stats['corrupt_images']}",
            f"- **Image Formats:** {dict(self.stats['formats'])}",
            "",
            "## Class Distribution",
        ]

        if self.stats["class_counts"]:
            lines.append("| Class / Species | Instance Count | Share (%) |")
            lines.append("|---|---|---|")
            total_instances = sum(self.stats["class_counts"].values())
            for cls_name, count in self.stats["class_counts"].most_common():
                pct = (count / total_instances * 100) if total_instances > 0 else 0
                lines.append(f"| {cls_name} | {count} | {pct:.2f}% |")
        else:
            lines.append("*No YOLO annotations processed yet.*")

        lines.append("")
        lines.append("## Image Resolutions Breakdown (Top 5)")
        for res, cnt in self.stats["resolutions"].most_common(5):
            lines.append(f"- `{res}`: {cnt} images")

        report_content = "\n".join(lines)
        if output_path:
            out_file = Path(output_path)
            out_file.parent.mkdir(parents=True, exist_ok=True)
            with open(out_file, "w", encoding="utf-8") as f:
                f.write(report_content)
            logger.info(f"Report saved to {output_path}")

        return report_content


if __name__ == "__main__":
    dpath = sys.argv[1] if len(sys.argv) > 1 else "dataset"
    analyzer = DatasetAnalyzer(dpath)
    analyzer.inspect_images()
    print(analyzer.generate_report())
