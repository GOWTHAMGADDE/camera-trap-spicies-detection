# CAMERA TRAP SPECIES DETECTION SYSTEM (CTSD)

An end-to-end Computer Vision and Deep Learning wildlife monitoring platform for automated animal detection, multi-class species identification, and ecological population analytics.

Built with **YOLOv8**, **PyTorch**, **FastAPI**, **SQLAlchemy**, and **React 18 + Vite + Tailwind CSS**.

---

## 🌟 Key Features

1. **Wildlife Species Detection & Identification:**
   - Detects multiple animals per camera trap frame.
   - Automatically draws bounding boxes with species labels and percentage confidence.
   - Uses Ultralytics YOLOv8 architecture fine-tuned for wildlife conservation.

2. **Batch Processing Engine:**
   - Supports uploading dozens of camera-trap photos simultaneously from field SD cards.
   - Fault-tolerant batch queue ensures valid images are processed even if a single file is corrupt.

3. **Scientific Relational Storage:**
   - Persists all detections, animal observations, and species tallies using SQLAlchemy ORM (SQLite / PostgreSQL ready).
   - Detection history and metrics survive server restarts.

4. **Interactive Wildlife Research Dashboard (React + Recharts):**
   - **Dashboard:** Real-time statistics, taxa distributions, and recent observations.
   - **Single Detection:** Drag-and-drop image analyzer with interactive confidence and IoU sliders.
   - **Batch Analysis:** Bulk upload monitor with per-file status reports.
   - **Detection History:** Searchable, filterable archive with bounding box modal viewer.
   - **Species Explorer:** Dynamic catalog of species recognized by the model.
   - **Analytics & Reports:** Distribution charts and one-click field observation CSV exports.
   - **About Project:** Capstone problem statement, methodology, and architectural specs.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **AI & Computer Vision** | Python, Ultralytics YOLOv8, PyTorch, OpenCV, Pillow, NumPy |
| **Backend API** | FastAPI, Pydantic V2, Uvicorn, Python-Multipart |
| **Database** | SQLite (development) / PostgreSQL (production ready), SQLAlchemy 2.0 ORM |
| **Frontend UI** | React 18, Vite, Tailwind CSS, Lucide Icons, Recharts, Axios |
| **Testing & QA** | Pytest, FastAPI TestClient, Vite Build Verification |

---

## 🚀 Quickstart & Installation

### Prerequisites
- Python 3.10+
- Node.js v18+ and npm

### 1. Clone & Set Up Python Environment
```bash
# Clone the repository
git clone <repo-url>
cd capstone

# Install Python backend dependencies
pip install -r backend/requirements.txt
```

### 2. Set Up React Frontend
```bash
cd frontend
npm install
npm run build
cd ..
```

---

## 🖥️ Running the Application

### Start Backend Server (FastAPI)
```bash
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```
- API Docs (Swagger): `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/health`

### Start Frontend Application (React + Vite)
In a separate terminal:
```bash
cd frontend
npm run dev
```
Open your browser at `http://localhost:5173`.

---

## 🧪 Testing and Quality Assurance

Run the automated backend test suite:
```bash
python -m pytest backend/tests/test_api.py -v
```
All 6 core API endpoints (Health, Detection, Batch, History, Statistics, CSV Export) are verified.

---

## 📊 Dataset Ingestion & Model Training

### Run Dataset Quality & Format Analysis
```bash
python training/dataset_analysis.py dataset
```

### Fine-Tune YOLOv8 on Custom Camera Trap Data
```bash
python training/train.py --data dataset/data.yaml --epochs 15 --batch 8
```

### Run Academic Model Evaluation (mAP, Precision, Recall, Latency)
```bash
python training/evaluate.py models/best.pt
```
Results, graphs, and Markdown evaluation reports are saved in `outputs/reports/` and `outputs/graphs/`.

---

## 📚 Academic Documentation
Detailed capstone documentation is available in the `docs/` folder:
- [Methodology & Architecture](docs/methodology.md)
- [30+ Viva Voce Questions & Answers](docs/viva_questions_and_answers.md)
- [Development Status Tracker](DEVELOPMENT_STATUS.md)
"# camera-trap-spicies-detection" 
"# camera-trap-spicies-detection" 
