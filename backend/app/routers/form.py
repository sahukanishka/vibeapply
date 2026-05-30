from fastapi import APIRouter, HTTPException
from app.config import get_settings
from app.models.schemas import (
    FormAnalyzeRequest,
    FormAnalyzeResponse,
    FieldMapping,
    GeneratedResponse,
    JobExtractRequest,
    JobExtractResponse,
)
from app.services.profile_store import get_profile
from app.services.form_analyzer import analyze_and_map_form
from app.services.response_generator import generate_response, generate_all_responses
from app.services.job_extractor import extract_job_context

router = APIRouter(prefix="/api", tags=["form"])


@router.post("/analyze-form", response_model=FormAnalyzeResponse)
async def analyze_form(request: FormAnalyzeRequest):
    settings = get_settings()
    if not settings.get_active_api_key():
        raise HTTPException(status_code=500, detail=f"API key not configured for provider: {settings.ai_provider.value}")

    profile = get_profile(request.profile_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found. Upload your resume first.")

    field_mappings = await analyze_and_map_form(
        profile=profile,
        form_fields=request.form_fields,
        job_context=request.job_context,
    )

    direct_mappings = [m for m in field_mappings if m.field_type != "generated"]
    generated_fields = [
        {"id": m.id, "question": m.value or next(
            (f.label or f.placeholder for f in request.form_fields if f.id == m.id),
            "",
        ), "label": next(
            (f.label for f in request.form_fields if f.id == m.id),
            "",
        )}
        for m in field_mappings if m.field_type == "generated"
    ]

    generated_responses = []
    if generated_fields:
        generated_responses = await generate_all_responses(
            profile=profile,
            generated_fields=generated_fields,
            job_context=request.job_context,
        )

    unmapped = [f.id for f in request.form_fields if f.id not in [m.id for m in field_mappings]]

    return FormAnalyzeResponse(
        field_mappings=direct_mappings,
        generated_responses=generated_responses,
        unmapped_fields=unmapped,
    )


@router.post("/extract-job", response_model=JobExtractResponse)
async def extract_job(request: JobExtractRequest):
    settings = get_settings()
    if not settings.get_active_api_key():
        raise HTTPException(status_code=500, detail=f"API key not configured for provider: {settings.ai_provider.value}")

    return await extract_job_context(request)
