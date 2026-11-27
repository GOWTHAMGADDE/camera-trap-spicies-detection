import logging
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.app.core.config import settings
from backend.app.database.session import engine, Base
from backend.app.models.entities import Detection, AnimalObservation, Species
from backend.app.api.endpoints import router as api_router
from backend.app.services.inference import inference_service

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

# Initialize SQLite database tables automatically on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Camera Trap Species Detection System (CTSD) API Service."
)

# Enable CORS for React frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount outputs/predictions for serving annotated imagery
predictions_dir = Path("outputs/predictions")
predictions_dir.mkdir(parents=True, exist_ok=True)
app.mount("/api/static/predictions", StaticFiles(directory=str(predictions_dir)), name="predictions")

# Register API Router
app.include_router(api_router, prefix="/api")


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "model_loaded": inference_service._model is not None,
        "active_classes_count": len(inference_service.get_registered_classes())
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)
