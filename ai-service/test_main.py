"""MediFlow AI Service tests — target 3/3 passing.

Covers:
  GET  /health   — health check
  POST /chat     — AI-powered medical chat assistant
  POST /ocr      — OCR text extraction from medical documents
"""

from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_health():
    """GET /health returns ok status with service name and version."""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["service"] == "mediflow-ai"
    assert data["version"] == "1.0.0"


def test_chat_returns_reply_intent_confidence():
    """POST /chat with a valid message returns reply, intent, confidence."""
    response = client.post(
        "/chat",
        json={"message": "I want to book an appointment", "history": []},
    )
    assert response.status_code == 200
    data = response.json()
    assert "reply" in data and data["reply"]
    assert data["intent"] == "appointment"
    assert data["confidence"] == 0.8


def test_chat_empty_message_returns_400():
    """POST /chat with an empty message returns 400."""
    response = client.post("/chat", json={"message": "   "})
    assert response.status_code == 400


def test_ocr_unsupported_type_returns_400():
    """POST /ocr with an unsupported file type returns 400."""
    response = client.post(
        "/ocr",
        files={"file": ("doc.txt", b"hello", "text/plain")},
    )
    assert response.status_code == 400


def test_ocr_supported_type_returns_ocr_response():
    """POST /ocr with a supported image type returns an OCRResponse shape."""
    response = client.post(
        "/ocr",
        files={"file": ("scan.png", b"\x89PNG\r\n\x1a\n", "image/png")},
    )
    assert response.status_code == 200
    data = response.json()
    assert "text" in data
    assert "confidence" in data
    assert "entities" in data
