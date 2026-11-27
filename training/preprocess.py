"""
Data Preprocessing, Augmentation, and Split Management for CTSD.
Handles image normalization, format conversions, sequence-aware splitting,
and reproducible offline/online data augmentations.
"""

import os
import shutil
import random
import logging
from pathlib import Path
from typing import List, Tuple, Dict, Optional
import cv2
import numpy as np
from PIL import Image, ImageEnhance

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)


class DataPreprocessor:
    def __init__(self, target_size: Tuple[int, int] = (640, 640)):
        self.target_size = target_size

    def validate_and_standardize_image(self, input_path: Path, output_path: Path) -> bool:
        """Read image, correct EXIF orientation, convert to RGB, and save standard JPEG/PNG."""
        try:
            with Image.open(input_path) as img:
                # Transpose according to EXIF orientation tag if present
                try:
                    import PIL.ImageOps
                    img = PIL.ImageOps.exif_transpose(img)
                except Exception:
                    pass
                
                rgb_img = img.convert("RGB")
                output_path.parent.mkdir(parents=True, exist_ok=True)
                rgb_img.save(output_path, "JPEG", quality=95)
                return True
        except Exception as e:
            logger.error(f"Failed to standardize image {input_path}: {e}")
            return False

    def split_dataset(
        self,
        images_dir: Path,
        labels_dir: Path,
        output_dir: Path,
        train_ratio: float = 0.70,
        val_ratio: float = 0.20,
        test_ratio: float = 0.10,
        seed: int = 42
    ) -> Dict[str, int]:
        """
        Splits images and labels into train/val/test splits.
        Maintains sequence groupings to avoid data leakage where image names
        share a sequence prefix (e.g., 'seq01_img001.jpg', 'seq01_img002.jpg').
        """
        random.seed(seed)
        all_images = [p for p in images_dir.glob("*") if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}]
        
        # Group by sequence if naming follows camera trap sequence convention
        groups: Dict[str, List[Path]] = {}
        for img in all_images:
            # Check for sequence identifier before underscore or first 8 chars
            seq_id = img.stem.split("_")[0] if "_" in img.stem else img.stem[:8]
            groups.setdefault(seq_id, []).append(img)

        group_keys = list(groups.keys())
        random.shuffle(group_keys)

        total_groups = len(group_keys)
        n_train = int(total_groups * train_ratio)
        n_val = int(total_groups * val_ratio)

        train_groups = set(group_keys[:n_train])
        val_groups = set(group_keys[n_train:n_train + n_val])
        test_groups = set(group_keys[n_train + n_val:])

        counts = {"train": 0, "val": 0, "test": 0}

        for split_name, assigned_groups in [("train", train_groups), ("val", val_groups), ("test", test_groups)]:
            target_img_dir = output_dir / "images" / split_name
            target_lbl_dir = output_dir / "labels" / split_name
            target_img_dir.mkdir(parents=True, exist_ok=True)
            target_lbl_dir.mkdir(parents=True, exist_ok=True)

            for g in assigned_groups:
                for img_path in groups[g]:
                    # Copy image
                    dest_img = target_img_dir / img_path.name
                    shutil.copy2(img_path, dest_img)

                    # Look for matching label
                    lbl_path = labels_dir / f"{img_path.stem}.txt"
                    if lbl_path.exists():
                        dest_lbl = target_lbl_dir / lbl_path.name
                        shutil.copy2(lbl_path, dest_lbl)
                    else:
                        # Empty file for background/negative samples
                        (target_lbl_dir / f"{img_path.stem}.txt").touch()

                    counts[split_name] += 1

        logger.info(f"Dataset split complete: {counts}")
        return counts

    def augment_sample(self, image_path: Path, output_image_path: Path, bboxes: List[List[float]]) -> Tuple[bool, List[List[float]]]:
        """
        Applies wildlife-safe photorealistic data augmentations:
        - Light random brightness/contrast adjust (mimicking daylight changes)
        - Horizontal flip (with corresponding bounding box x-coord flip)
        Returns the augmented status and updated bounding boxes.
        """
        try:
            with Image.open(image_path) as img:
                img = img.convert("RGB")
                new_boxes = [box.copy() for box in bboxes]

                # 50% chance of horizontal flip
                if random.random() > 0.5:
                    img = img.transpose(Image.FLIP_LEFT_RIGHT)
                    for box in new_boxes:
                        # box format: [class_id, x_center, y_center, w, h]
                        box[1] = 1.0 - box[1]

                # Random brightness variation [0.85, 1.15]
                enhancer = ImageEnhance.Brightness(img)
                factor = random.uniform(0.85, 1.15)
                img = enhancer.enhance(factor)

                output_image_path.parent.mkdir(parents=True, exist_ok=True)
                img.save(output_image_path, "JPEG", quality=90)
                return True, new_boxes
        except Exception as e:
            logger.error(f"Augmentation failed for {image_path}: {e}")
            return False, bboxes
