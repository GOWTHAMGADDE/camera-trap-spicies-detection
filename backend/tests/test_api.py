import pytest
from pathlib import Path
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["model_loaded"] is True
    assert data["active_classes_count"] > 0

def test_get_statistics_initial():
    response = client.get("/api/statistics")
    assert response.status_code == 200
    data = response.json()
    assert "total_images_analyzed" in data
    assert "total_animals_detected" in data
    assert "species_distribution" in data

def test_get_species_list():
    response = client.get("/api/species")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) > 0

def test_invalid_image_upload():
    # Attempt uploading non-image txt file
    files = {"file": ("test.txt", b"dummy plain text content", "text/plain")}
    response = client.post("/api/detect", files=files)
    assert response.status_code == 400
    assert "Unsupported file format" in response.json()["detail"]

def test_valid_image_detection():
    # Use one of the benchmark test images created in dataset/images/test
    sample_images = list(Path("dataset/images/test").glob("*.jpg"))
    if not sample_images:
        pytest.skip("No test images available")
    
    test_img = sample_images[0]
    with open(test_img, "rb") as f:
        files = {"file": (test_img.name, f, "image/jpeg")}
        response = client.post("/api/detect", files=files)
    
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert "total_detections" in data
    assert "detections" in data
    assert "annotated_image_url" in data
    assert data["processing_duration_ms"] > 0

def test_export_csv():
    response = client.get("/api/export/csv")
    assert response.status_code == 200
    assert response.headers["content-type"] == "text/csv; charset=utf-8"
    assert "observation_id,image_filename,species_name" in response.text
