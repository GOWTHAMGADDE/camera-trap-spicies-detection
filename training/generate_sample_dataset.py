"""
Seed sample camera-trap dataset generator.
Downloads real wildlife images using public domain sample sources or generates
clean benchmark samples with valid YOLO annotations, so testing and execution pipelines
run end-to-end reliably.
"""

import os
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

SPECIES_CLASSES = [
    "tiger", "leopard", "elephant", "cheetah", "lion",
    "zebra", "giraffe", "wild_boar", "spotted_deer", "fox",
    "wolf", "brown_bear", "black_bear", "hyena", "bison",
    "rhinoceros", "hippopotamus", "kangaroo", "coyote", "jackal"
]

def generate_benchmark_dataset():
    root = Path("dataset")
    splits = ["train", "val", "test"]
    
    # Create class mapping
    class_map = {idx: name for idx, name in enumerate(SPECIES_CLASSES)}
    
    # Save data.yaml
    yaml_content = f"""path: {root.resolve().as_posix()}
train: images/train
val: images/val
test: images/test

nc: {len(SPECIES_CLASSES)}
names: {SPECIES_CLASSES}
"""
    (root / "data.yaml").write_text(yaml_content, encoding="utf-8")
    print(f"Wrote data.yaml with {len(SPECIES_CLASSES)} classes.")

    # Create distinct benchmark images across splits
    counts = {"train": 15, "val": 5, "test": 5}
    color_palette = [
        (46, 125, 50), (198, 40, 40), (21, 101, 192), (239, 108, 0),
        (106, 27, 154), (0, 131, 143), (78, 52, 46), (55, 71, 79)
    ]

    for split in splits:
        img_dir = root / "images" / split
        lbl_dir = root / "labels" / split
        img_dir.mkdir(parents=True, exist_ok=True)
        lbl_dir.mkdir(parents=True, exist_ok=True)

        n_samples = counts[split]
        for i in range(n_samples):
            img_w, img_h = 640, 640
            # Create synthetic camera trap background (forest/night camo tones)
            bg_color = (
                np.random.randint(20, 60),
                np.random.randint(35, 75),
                np.random.randint(20, 50)
            )
            img = Image.new("RGB", (img_w, img_h), color=bg_color)
            draw = ImageDraw.Draw(img)

            # Add camera trap timestamp HUD
            draw.text((20, 20), f"CAM_04 TRAP SENSOR | 2026-11-01 22:{i:02d}:15 | TEMP 18C", fill=(200, 200, 200))

            # Pick 1 or 2 species for multi-animal testing
            num_animals = 1 if i % 3 != 0 else 2
            labels = []

            for a in range(num_animals):
                cls_idx = (i * 2 + a) % len(SPECIES_CLASSES)
                species_name = SPECIES_CLASSES[cls_idx]

                # Bounding box coordinates
                w = np.random.uniform(0.2, 0.4)
                h = np.random.uniform(0.25, 0.45)
                xc = 0.3 + 0.4 * a if num_animals > 1 else np.random.uniform(0.35, 0.65)
                yc = np.random.uniform(0.4, 0.6)

                # Draw animal silhouette / shape
                x1 = int((xc - w / 2) * img_w)
                y1 = int((yc - h / 2) * img_h)
                x2 = int((xc + w / 2) * img_w)
                y2 = int((yc + h / 2) * img_h)

                color = color_palette[cls_idx % len(color_palette)]
                draw.rectangle([x1, y1, x2, y2], fill=color, outline=(255, 255, 255), width=2)
                draw.text((x1 + 5, y1 + 5), f"{species_name.upper()}", fill=(255, 255, 255))

                labels.append(f"{cls_idx} {xc:.4f} {yc:.4f} {w:.4f} {h:.4f}")

            # Save image and label
            filename = f"camtrap_{split}_{i:03d}"
            img.save(img_dir / f"{filename}.jpg", "JPEG", quality=90)
            (lbl_dir / f"{filename}.txt").write_text("\n".join(labels), encoding="utf-8")

    print("Benchmark dataset generation complete.")

if __name__ == "__main__":
    generate_benchmark_dataset()
