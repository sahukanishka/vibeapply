import json
import os
from pathlib import Path
from app.models.schemas import Profile, ProfileUpdateRequest

DATA_DIR = Path(__file__).parent.parent.parent / "data"
DATA_DIR.mkdir(exist_ok=True)


def _get_profile_path(profile_id: str) -> Path:
    return DATA_DIR / f"profile_{profile_id}.json"


def save_profile(profile: Profile):
    path = _get_profile_path(profile.id)
    with open(path, "w") as f:
        json.dump(profile.model_dump(), f, indent=2)


def get_profile(profile_id: str) -> Profile | None:
    path = _get_profile_path(profile_id)
    if not path.exists():
        return None
    with open(path, "r") as f:
        data = json.load(f)
    return Profile(**data)


def update_profile(profile_id: str, update: ProfileUpdateRequest) -> Profile:
    profile = get_profile(profile_id)
    if not profile:
        profile = Profile(id=profile_id)

    if update.personal is not None:
        profile.personal = update.personal
    if update.job_preferences is not None:
        profile.job_preferences = update.job_preferences
    if update.work_experience is not None:
        profile.work_experience = update.work_experience
    if update.education is not None:
        profile.education = update.education
    if update.skills is not None:
        profile.skills = update.skills
    if update.projects is not None:
        profile.projects = update.projects

    from datetime import datetime
    profile.updated_at = datetime.utcnow().isoformat()

    save_profile(profile)
    return profile


def list_profiles(user_id: str = "default") -> list[Profile]:
    profiles = []
    for f in DATA_DIR.glob("profile_*.json"):
        with open(f, "r") as fh:
            data = json.load(fh)
        profile = Profile(**data)
        if profile.user_id == user_id:
            profiles.append(profile)
    return profiles
