# 30+ Comprehensive Viva Voce Questions & Answers
## Camera Trap Species Detection System (CTSD) – Academic Review Preparation

---

### Category 1: Computer Vision & Object Detection Fundamentals

#### Q1: What is the fundamental difference between Image Classification and Object Detection?
**Answer:** Image classification assigns a single categorical label to an entire image without locating objects. In contrast, object detection predicts both "what" (species classification) and "where" (spatial bounding box coordinates: $x_1, y_1, x_2, y_2$ or center $x, y, w, h$) for every individual object present, allowing multiple animals to be detected simultaneously.

#### Q2: What is Intersection over Union (IoU) and why is it important in CTSD?
**Answer:** IoU is an evaluation metric that measures the overlap between a predicted bounding box ($B_p$) and the ground truth annotation box ($B_{gt}$):
$$\text{IoU} = \frac{\text{Area of Overlap}}{\text{Area of Union}}$$
In CTSD, IoU is used during Non-Maximum Suppression (NMS) to eliminate duplicate overlapping boxes and in evaluation to determine whether a detection counts as a True Positive (typically IoU $\ge 0.50$).

#### Q3: What is Non-Maximum Suppression (NMS)?
**Answer:** During inference, dense neural networks produce multiple overlapping candidate bounding boxes for a single animal. NMS sorts boxes by confidence score, picks the highest confidence box, and suppresses (discards) any surrounding box whose IoU with the highest box exceeds a defined threshold (e.g., 0.45), leaving a single clean bounding box.

#### Q4: Why is YOLOv8 chosen over two-stage detectors like Faster R-CNN?
**Answer:** Faster R-CNN utilizes a separate Region Proposal Network (RPN) followed by RoI pooling and classification, making it computationally heavy (often < 10 FPS). YOLOv8 is a single-stage, anchor-free detector that predicts bounding boxes and class logits in a single unified pass, delivering higher inference speeds (>30 FPS) suitable for high-volume camera trap photo dumps while maintaining competitive accuracy.

#### Q5: What is an anchor-free object detector, and how does YOLOv8 implement it?
**Answer:** Traditional detectors used predefined anchor boxes of fixed aspect ratios and scales. YOLOv8 is anchor-free: it directly predicts the distance from the center of an object to its four bounding box edges, significantly reducing hyperparameter complexity and improving generalization to animals of varying shapes and orientations.

---

### Category 2: Evaluation Metrics & Academic Rigor

#### Q6: Explain Precision, Recall, and the F1-Score in wildlife monitoring.
**Answer:**
- **Precision:** $\frac{TP}{TP + FP}$ — Out of all animals the model detected, what fraction was actually wildlife? High precision means few false alarms (such as foliage labeled as an animal).
- **Recall:** $\frac{TP}{TP + FN}$ — Out of all animals actually present, what fraction did the model catch? High recall means few missed animals.
- **F1-Score:** The harmonic mean of precision and recall ($2 \cdot \frac{P \cdot R}{P + R}$).

#### Q7: What is Mean Average Precision (mAP) and what is the difference between mAP@0.5 and mAP@0.5:0.95?
**Answer:** Average Precision (AP) is the area under the Precision-Recall curve for a specific class. Mean Average Precision (mAP) is the mean of AP across all classes.
- **mAP@0.5:** Measures detection quality at an IoU threshold of 0.50.
- **mAP@0.5:0.95 (COCO metric):** Calculates the average mAP across 10 IoU thresholds from 0.50 to 0.95 in steps of 0.05, rewarding precise bounding box localization.

#### Q8: Why can you not use simple accuracy as a metric for object detection?
**Answer:** Object detection involves variable numbers of objects per image, spatial localization coordinates, and an overwhelming proportion of background pixels. Accuracy does not penalize localization errors or duplicate boxes, making Precision, Recall, and mAP the accepted scientific standards.

---

### Category 3: Dataset, Preprocessing & Augmentation

#### Q9: What is data leakage in camera trap datasets and how did you prevent it?
**Answer:** Camera traps take rapid burst sequences when triggered (e.g., 3–5 photos within seconds of the same passing animal). If images from the same sequence are randomly split between training and testing, the model merely memorizes the background rather than learning generalizable wildlife features. CTSD prevents this by grouping sequences by timestamp/camera ID prefix prior to splitting into 70% train, 20% val, and 10% test partitions.

#### Q10: What data augmentations were applied and why?
**Answer:** We applied horizontal flips, random brightness adjustments (simulating daylight to dusk variations), and scaling. We avoided extreme distortions or vertical flips because animals rarely appear inverted in camera trap captures.

#### Q11: How does CTSD handle class imbalance?
**Answer:** In nature, common species (e.g., deer, wild boar) occur far more frequently than apex predators (e.g., tigers, leopards). We mitigate this through focal loss components within YOLOv8's loss function, targeted data augmentation, and evaluating performance on a per-class basis rather than aggregate metrics alone.

---

### Category 4: Software Architecture & Full-Stack Implementation

#### Q12: Why use FastAPI instead of Flask or Django?
**Answer:** FastAPI is built on ASGI (Starlette) and provides native asynchronous (`async`/`await`) request handling, automatic OpenAPI/Swagger documentation generation, and high-performance serialization via Pydantic V2, making it ideal for serving compute-intensive AI inference endpoints.

#### Q13: How is model inference cached to prevent performance bottlenecks?
**Answer:** In `backend/app/services/inference.py`, the YOLO model is loaded into memory as a Singleton pattern during server startup. If the model were reloaded on every incoming HTTP request, each request would suffer a 1–3 second disk I/O penalty.

#### Q14: Describe the database schema and relational mapping in CTSD.
**Answer:** CTSD uses SQLAlchemy ORM with three core tables:
1. `detections`: Stores image metadata (filename, storage path, annotated path, latency, upload timestamp).
2. `animal_observations`: Stores individual animal instances linked to `detections.id` via foreign key (species name, class ID, confidence score, bounding box coordinates).
3. `species`: Aggregates taxon-level frequencies and mean confidence for rapid dashboard queries.

#### Q15: How does the batch analysis endpoint prevent a single corrupted file from crashing the entire upload?
**Answer:** The `/api/detect/batch` endpoint processes each file within an isolated `try...except` block. If an individual image has an unsupported format or is corrupt, an error status is attached to that specific item while all other valid images in the batch proceed through inference and database persistence.

---

### Category 5: Real-World Deployment & Limitations

#### Q16: What are the primary limitations of the current CTSD deployment?
**Answer:**
1. Night-time infrared captures have reduced color fidelity, making dark-furred animals harder to differentiate.
2. Severe animal occlusion behind dense forest foliage or mud camouflaging can reduce bounding box precision.
3. Edge deployment on battery-powered camera traps requires model quantization (e.g., INT8 TensorRT or ONNX Runtime).

#### Q17: How would you migrate CTSD from local SQLite to a production cloud deployment?
**Answer:** Because CTSD uses SQLAlchemy ORM, migration requires changing the `DATABASE_URL` environment variable from SQLite to PostgreSQL (`postgresql://user:password@host/dbname`). The static storage can be redirected to an AWS S3 bucket, and FastAPI can be containerized using Docker.

#### Q18: How does the React frontend maintain responsive performance with large datasets?
**Answer:** The frontend leverages pagination and server-side filtering via the `/api/detections` and `/api/statistics` endpoints rather than fetching all raw images at once, keeping the DOM lightweight and rendering responsive charts via Recharts.
