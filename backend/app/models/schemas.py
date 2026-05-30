from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class WorkExperience(BaseModel):
    company: str = ""
    title: str = ""
    start_date: str = ""
    end_date: str = ""
    description: str = ""
    location: str = ""


class Education(BaseModel):
    school: str = ""
    degree: str = ""
    field: str = ""
    start_date: str = ""
    end_date: str = ""
    gpa: str = ""


class Project(BaseModel):
    name: str = ""
    description: str = ""
    url: str = ""
    technologies: list[str] = []


class PersonalInfo(BaseModel):
    name: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    linkedin: str = ""
    github: str = ""
    website: str = ""
    summary: str = ""
    gender: str = ""
    pronouns: str = ""


class JobPreferences(BaseModel):
    citizenship: str = ""
    work_authorization: str = ""
    requires_sponsorship: bool = False
    willing_to_relocate: bool = False
    remote_preference: str = ""  # remote, hybrid, onsite, any
    desired_salary: str = ""
    desired_role: str = ""
    available_from: str = ""
    race_ethnicity: str = ""
    veteran_status: str = ""
    disability_status: str = ""


class Profile(BaseModel):
    id: str = ""
    user_id: str = "default"
    personal: PersonalInfo = PersonalInfo()
    job_preferences: JobPreferences = JobPreferences()
    work_experience: list[WorkExperience] = []
    education: list[Education] = []
    skills: list[str] = []
    projects: list[Project] = []
    created_at: Optional[str] = None
    updated_at: Optional[str] = None


class ResumeParseResponse(BaseModel):
    profile: Profile
    raw_text: str = ""


class FormFieldInput(BaseModel):
    id: str
    tag: str = ""  # input, textarea, select
    type: str = ""  # text, email, tel, select, checkbox, radio, textarea
    label: str = ""
    placeholder: str = ""
    name: str = ""
    options: list[str] = []
    is_required: bool = False
    surrounding_text: str = ""


class JobContext(BaseModel):
    company: str = ""
    title: str = ""
    description: str = ""
    url: str = ""


class FormAnalyzeRequest(BaseModel):
    profile_id: str = "default"
    form_fields: list[FormFieldInput]
    job_context: Optional[JobContext] = None


class FieldMapping(BaseModel):
    id: str
    value: str
    confidence: float = 0.0
    field_type: str = "direct"  # direct | generated


class GeneratedResponse(BaseModel):
    id: str
    question: str
    response: str
    confidence: float = 0.0


class FormAnalyzeResponse(BaseModel):
    field_mappings: list[FieldMapping] = []
    generated_responses: list[GeneratedResponse] = []
    unmapped_fields: list[str] = []


class GenerateRequest(BaseModel):
    profile_id: str = "default"
    question: str
    label: str = ""
    job_context: Optional[JobContext] = None
    max_length: int = 300


class GenerateResponse(BaseModel):
    response: str


class JobExtractRequest(BaseModel):
    html: str = ""
    url: str = ""
    page_text: str = ""


class JobExtractResponse(BaseModel):
    company: str = ""
    title: str = ""
    description: str = ""
    key_requirements: list[str] = []
    location: str = ""
    remote: bool = False


class ProfileUpdateRequest(BaseModel):
    personal: Optional[PersonalInfo] = None
    job_preferences: Optional[JobPreferences] = None
    work_experience: Optional[list[WorkExperience]] = None
    education: Optional[list[Education]] = None
    skills: Optional[list[str]] = None
    projects: Optional[list[Project]] = None
