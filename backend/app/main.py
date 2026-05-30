from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings
from app.routers import resume, profile, form, generation

settings = get_settings()

app = FastAPI(
    title="VibeApply API",
    description="AI-powered job application autofill backend",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume.router)
app.include_router(profile.router)
app.include_router(form.router)
app.include_router(generation.router)


@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "vibeapply-api"}


@app.get("/api/config-status")
async def config_status():
    return {
        "provider": settings.ai_provider.value,
        "configured": bool(settings.get_active_api_key()),
        "model": settings.get_active_model(),
    }
