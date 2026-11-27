# CAMERA TRAP SPECIES DETECTION SYSTEM (CTSD)
## Final-Year Engineering Capstone Project: Comprehensive Architecture & Research Documentation

---

## 1. ABSTRACT
Automated wildlife monitoring using camera traps is crucial for biodiversity conservation and ecological research. However, camera traps capture thousands of images, many of which contain complex forest backgrounds, varying light levels, or multiple species. The **Camera Trap Species Detection System (CTSD)** is an end-to-end computer vision and software platform built to automate wildlife detection, species identification, and spatial bounding box localization using a fine-tuned **YOLOv8** convolutional network. Connected to a high-throughput **FastAPI** backend and an interactive **React + Vite** scientific dashboard, CTSD enables both single-image analysis and batch SD-card ingestion, persisting time-series observations in a structured relational database and providing real-time ecological population analytics and CSV exports.

---

## 2. PROBLEM STATEMENT
Ecologists and wildlife conservationists face significant bottlenecks:
- **Massive Data Volume:** Field seasons produce hundreds of thousands of raw photos.
- **High False Trigger Rates:** Wind-blown foliage and shadows trigger up to 70% blank or empty captures.
- **Labor-Intensive Classification:** Manual species tagging requires scarce expert taxonomic knowledge.
- **Delayed Intervention:** Weeks to months of tagging delays prevent timely anti-poaching or conservation action.

---

## 3. LITERATURE REVIEW OUTLINE
1. **Traditional Machine Learning in Ecology:** Early approaches relied on handcrafted feature descriptors (HOG, SIFT) coupled with Support Vector Machines (SVM). These methods lacked robustness across illumination shifts and complex foliage occlusions.
2. **Two-Stage Detectors (Faster R-CNN):** Offered high spatial accuracy via Region Proposal Networks (RPNs), but exhibited high computational latency (100–300 ms/frame), rendering them impractical for bulk camera trap triage.
3. **Single-Stage Detectors (YOLO Series & YOLOv8):** Single-stage anchor-free architectures predict class probabilities and bounding box coordinates in a single neural pass, achieving superior trade-offs between mean Average Precision (mAP) and real-time inference speed (>30 FPS).

---

## 4. EXISTING VS. PROPOSED SYSTEM

| Dimension | Existing Manual / Prototype Systems | CTSD (Proposed System) |
|---|---|---|
| **Taxonomic Identification** | Manual human tagging / Simple whole-image classifiers | Automated multi-instance YOLOv8 bounding box detection |
| **Multi-Animal Handling** | Fails or labels only single dominant class | Identifies and bounds multiple distinct species per frame |
| **Batch Processing** | Manual file-by-file upload | Asynchronous bulk processing with error isolation |
| **Data Persistence** | Ad-hoc spreadsheets | Relational SQLite / PostgreSQL schema with timestamps |
| **Researcher Dashboard** | Non-existent or static terminal scripts | Interactive React telemetry, charts, and CSV report export |

---

## 5. SYSTEM ARCHITECTURE & DATA FLOW

```
 [ Field Camera Traps ]
          │ (SD Card Bulk Image Dumps / Field Photos)
          ▼
 [ Frontend Application: React 18 + Vite + Tailwind CSS ]
   - Single Image Detection Portal (Canvas Preview, Sliders)
   - Batch Processing Queue (Multi-upload, Status Breakdown)
   - Real-time Analytics & Species Explorer
          │
          │ (HTTP REST / Multipart Form Data)
          ▼
 [ Backend Server: FastAPI Framework ]
   - Request Validation (MIME type, file size bounds)
   - Asynchronous Request Routing & CORS Enforcement
          │
          ├──► [ YOLOv8 Inference Engine (Ultralytics + PyTorch) ]
          │      - Memory-cached Model Weights (`models/best.pt`)
          │      - Multi-taxa Bounding Box Regression & NMS
          │      - OpenCV Visual Coordinate Overlay
          │
          └──► [ Persistence Layer: SQLAlchemy 2.0 ORM ]
                 - SQLite Database (`backend/app/database/ctsd.db`)
                 - Tables: `detections`, `animal_observations`, `species`
                 - Relational Integrity & Observation Aggregations
```

---

## 6. EXPERIMENTAL SETUP & METHODOLOGY
- **Model Architecture:** YOLOv8 Nano (`yolov8n.pt`) fine-tuned for wildlife taxonomy.
- **Input Resolution:** 640 × 640 pixels with automated EXIF orientation normalization.
- **Evaluation Metrics:**
  - Precision ($P = \frac{TP}{TP + FP}$)
  - Recall ($R = \frac{TP}{TP + FN}$)
  - F1-Score ($2 \cdot \frac{P \cdot R}{P + R}$)
  - Mean Average Precision at IoU 0.50 ($\text{mAP}@0.5$)
  - Mean Average Precision across IoU 0.50:0.95 ($\text{mAP}@0.5:0.95$)
- **Latency & Throughput:** Inference latency measured in milliseconds per frame ($ms$) and converted to frames per second ($FPS$).
