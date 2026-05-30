from fastapi import APIRouter, UploadFile, File, HTTPException
from app.config import get_settings
from app.models.schemas import ResumeParseResponse, Profile
from app.services.resume_parser import parse_resume_text
from app.services.profile_store import save_profile, get_profile
import uuid

router = APIRouter(prefix="/api", tags=["resume"])


def extract_text_from_file(file: UploadFile) -> str:
    if file.filename and file.filename.endswith(".pdf"):
        from pypdf import PdfReader
        reader = PdfReader(file.file)
        return "\n".join(page.extract_text() or "" for page in reader.pages)
    elif file.filename and file.filename.endswith((".docx", ".doc")):
        from docx import Document
        doc = Document(file.file)
        return "\n".join(p.text for p in doc.paragraphs)
    else:
        return file.file.read().decode("utf-8", errors="ignore")


@router.post("/parse-resume", response_model=ResumeParseResponse)
async def parse_resume(file: UploadFile = File(...)):
    settings = get_settings()
    if not settings.get_active_api_key():
        raise HTTPException(status_code=500, detail=f"API key not configured for provider: {settings.ai_provider.value}")

    content = await file.read()
    if len(content) > settings.max_file_size_mb * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large")

    file.file.seek(0)
    resume_text = extract_text_from_file(file)

    if not resume_text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from file")

    profile = await parse_resume_text(resume_text)
    profile.id = str(uuid.uuid4())
    profile.user_id = "default"
    from datetime import datetime
    profile.created_at = datetime.utcnow().isoformat()
    profile.updated_at = profile.created_at

    save_profile(profile)

    return ResumeParseResponse(profile=profile, raw_text=resume_text)
