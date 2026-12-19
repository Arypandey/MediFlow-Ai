"""MediFlow AI Service — FastAPI

Endpoints:
  GET  /health   — health check
  POST /chat     — AI-powered medical chat assistant
  POST /ocr      — OCR text extraction from medical documents
"""

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import os

app = FastAPI(title="MediFlow AI Service", version="1.0.0")

# CORS — allow the frontend to call this service
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:5173").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    history: Optional[List[ChatMessage]] = None
    context: Optional[str] = None  # e.g. "patient", "doctor", "receptionist"


class ChatResponse(BaseModel):
    reply: str
    intent: Optional[str] = None
    confidence: Optional[float] = None


class OCRResponse(BaseModel):
    text: str
    confidence: Optional[float] = None
    entities: Optional[List[str]] = None


@app.get("/health")
async def health() -> dict:
    """Health check endpoint."""
    return {"status": "ok", "service": "mediflow-ai", "version": "1.0.0"}


@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest) -> ChatResponse:
    """AI-powered medical chat assistant.

    Placeholder implementation — integrate with an LLM provider (OpenAI, Anthropic,
    or a local model) by setting the appropriate API key in the environment.
    Never hardcode real API keys; use .env.example placeholders only.
    """
    message = req.message.strip()
    if not message:
        raise HTTPException(status_code=400, detail="Message is required")

    # TODO: Wire up a real LLM here. Example hooks:
    # - openai.ChatCompletion.create(...)  # when OPENAI_API_KEY is set
    # - anthropic.Anthropic().messages.create(...)  # when ANTHROPIC_API_KEY is set
    #
    # For now return a safe, deterministic placeholder response.
    reply = (
        "I'm your MediFlow AI assistant. I can help you with appointment-related "
        "questions, medical record summaries, and general hospital information. "
        f"You asked: '{message}'. "
        "Connect an LLM API key to enable full conversational responses."
    )
    intent = "general_inquiry"
    confidence = 0.5

    lower = message.lower()
    if any(w in lower for w in ["appointment", "book", "schedule"]):
        intent = "appointment"
        confidence = 0.8
    elif any(w in lower for w in ["record", "medical", "history"]):
        intent = "medical_record"
        confidence = 0.8
    elif any(w in lower for w in ["prescription", "medicine", "drug"]):
        intent = "prescription"
        confidence = 0.8

    return ChatResponse(reply=reply, intent=intent, confidence=confidence)


@app.post("/ocr", response_model=OCRResponse)
async def ocr(file: UploadFile = File(...)) -> OCRResponse:
    """OCR text extraction from medical documents.

    Placeholder implementation — integrate with an OCR engine (Tesseract, AWS
    Textract, Azure Form Recognizer, or Google Cloud Vision) as needed.
    """
    allowed = {"image/png", "image/jpeg", "image/jpg", "image/webp", "application/pdf"}
    if file.content_type not in allowed:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {file.content_type}",
        )

    # TODO: Wire up a real OCR engine here.
    # Extract `await file.read()` and run it through your OCR provider.
    return OCRResponse(
        text="",
        confidence=None,
        entities=[],
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "8000")))
