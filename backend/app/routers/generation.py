from fastapi import APIRouter, HTTPException
from app.config import get_settings
from app.models.schemas import GenerateRequest, GenerateResponse
from app.services.profile_store import get_profile
from app.services.response_generator import generate_response

router = APIRouter(prefix="/api", tags=["generation"])


@router.post("/generate", response_model=GenerateResponse)
async def generate_text(request: GenerateRequest):
    settings = get_settings()
    if not settings.get_active_api_key():
        raise HTTPException(status_code=500, detail=f"API key not configured for provider: {settings.ai_provider.value}")

    profile = get_profile(request.profile_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    result = await generate_response(
        profile=profile,
        question=request.question,
        label=request.label,
        job_context=request.job_context,
        max_length=request.max_length,
    )

    return GenerateResponse(response=result.response)
