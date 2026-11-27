# CTSD YOLOv8 Model Evaluation Report
**Evaluated Model Checkpoint:** `models\best.pt`  
**Evaluation Partition:** `test`

## Overall Detection Performance
| Metric | Value | Description |
|---|---|---|
| **Precision (P)** | **0.0** | Fraction of true wildlife detections out of all predicted detections |
| **Recall (R)** | **0.0** | Fraction of ground truth animals successfully identified |
| **F1-Score** | **0.0** | Harmonic mean of Precision and Recall |
| **mAP@0.5** | **0.0** | Mean Average Precision at IoU threshold = 0.50 |
| **mAP@0.5:0.95** | **0.0** | Average Precision averaged across IoU thresholds from 0.50 to 0.95 |

## Real-time Inference Efficiency
- **End-to-End Latency:** `127.22 ms` per image
- **Estimated Throughput:** `7.9 FPS`

## Object Detection vs. Classification Metrics
- **Classification:** Only measures if a species label matches an entire image.
- **Object Detection:** Requires both correct class prediction AND spatial bounding box localization with sufficient Intersection over Union (IoU ≥ 0.50).

## Per-Class Breakdown
| Species Class | mAP@0.5:0.95 |
|---|---|
| person | 0.0 |
| bicycle | 0.0 |
| car | 0.0 |
| motorcycle | 0.0 |
| airplane | 0.0 |
| bus | 0.0 |
| train | 0.0 |
| truck | 0.0 |
| boat | 0.0 |
| traffic light | 0.0 |
| fire hydrant | 0.0 |
| stop sign | 0.0 |
| parking meter | 0.0 |
| bench | 0.0 |
| bird | 0.0 |
| cat | 0.0 |
| dog | 0.0 |
| horse | 0.0 |
| sheep | 0.0 |
| cow | 0.0 |
| elephant | 0.0 |
| bear | 0.0 |
| zebra | 0.0 |
| giraffe | 0.0 |
| backpack | 0.0 |
| umbrella | 0.0 |
| handbag | 0.0 |
| tie | 0.0 |
| suitcase | 0.0 |
| frisbee | 0.0 |
| skis | 0.0 |
| snowboard | 0.0 |
| sports ball | 0.0 |
| kite | 0.0 |
| baseball bat | 0.0 |
| baseball glove | 0.0 |
| skateboard | 0.0 |
| surfboard | 0.0 |
| tennis racket | 0.0 |
| bottle | 0.0 |
| wine glass | 0.0 |
| cup | 0.0 |
| fork | 0.0 |
| knife | 0.0 |
| spoon | 0.0 |
| bowl | 0.0 |
| banana | 0.0 |
| apple | 0.0 |
| sandwich | 0.0 |
| orange | 0.0 |
| broccoli | 0.0 |
| carrot | 0.0 |
| hot dog | 0.0 |
| pizza | 0.0 |
| donut | 0.0 |
| cake | 0.0 |
| chair | 0.0 |
| couch | 0.0 |
| potted plant | 0.0 |
| bed | 0.0 |
| dining table | 0.0 |
| toilet | 0.0 |
| tv | 0.0 |
| laptop | 0.0 |
| mouse | 0.0 |
| remote | 0.0 |
| keyboard | 0.0 |
| cell phone | 0.0 |
| microwave | 0.0 |
| oven | 0.0 |
| toaster | 0.0 |
| sink | 0.0 |
| refrigerator | 0.0 |
| book | 0.0 |
| clock | 0.0 |
| vase | 0.0 |
| scissors | 0.0 |
| teddy bear | 0.0 |
| hair drier | 0.0 |
| toothbrush | 0.0 |