from fastapi import APIRouter, HTTPException
from app.models.schemas import Profile, ProfileUpdateRequest
from app.services.profile_store import get_profile, update_profile, list_profiles

router = APIRouter(prefix="/api", tags=["profile"])


@router.get("/profile/{profile_id}", response_model=Profile)
async def get_user_profile(profile_id: str):
    profile = get_profile(profile_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.put("/profile/{profile_id}", response_model=Profile)
async def update_user_profile(profile_id: str, update: ProfileUpdateRequest):
    try:
        profile = update_profile(profile_id, update)
        return profile
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/profiles", response_model=list[Profile])
async def list_user_profiles(user_id: str = "default"):
    return list_profiles(user_id)
