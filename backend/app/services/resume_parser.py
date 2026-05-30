from app.services.openai_service import structured_completion
from app.models.schemas import Profile, PersonalInfo, JobPreferences, WorkExperience, Education, Project

SYSTEM_PROMPT = """You are a resume parsing expert. Extract structured information from the resume text.
Return ONLY valid JSON matching the exact schema provided. If any field is not present, use empty string or empty array.
Be precise and accurate. Do not hallucinate information."""

USER_PROMPT_TEMPLATE = """Parse the following resume text and extract all information into structured JSON format.

Resume Text:
{resume_text}

Return a JSON object with this exact structure:
{{
  "personal": {{
    "name": "",
    "email": "",
    "phone": "",
    "location": "",
    "linkedin": "",
    "github": "",
    "website": "",
    "summary": "",
    "gender": "",
    "pronouns": ""
  }},
  "job_preferences": {{
    "citizenship": "",
    "work_authorization": "",
    "requires_sponsorship": false,
    "willing_to_relocate": false,
    "remote_preference": "",
    "desired_salary": "",
    "desired_role": "",
    "available_from": "",
    "race_ethnicity": "",
    "veteran_status": "",
    "disability_status": ""
  }},
  "work_experience": [
    {{
      "company": "",
      "title": "",
      "start_date": "",
      "end_date": "",
      "description": "",
      "location": ""
    }}
  ],
  "education": [
    {{
      "school": "",
      "degree": "",
      "field": "",
      "start_date": "",
      "end_date": "",
      "gpa": ""
    }}
  ],
  "skills": [],
  "projects": [
    {{
      "name": "",
      "description": "",
      "url": "",
      "technologies": []
    }}
  ]
}}

Rules:
1. Extract all work experiences with dates in YYYY-MM format if possible.
2. Extract all education entries.
3. List all technical and soft skills mentioned.
4. Extract any projects with their descriptions.
5. Extract LinkedIn, GitHub, portfolio URLs if present.
6. If "Present" or "Current" is used for end_date, use empty string.
7. Gender and pronouns: try to infer from the resume text (he/she/they, Mr/Ms/Mx). Leave empty if unclear.
8. Work authorization/citizenship: infer from location, university, or explicit mentions.
9. Most job_preferences fields will be empty unless explicitly mentioned in the resume — that's expected.
"""


async def parse_resume_text(resume_text: str) -> Profile:
    data = await structured_completion(
        system_prompt=SYSTEM_PROMPT,
        user_prompt=USER_PROMPT_TEMPLATE.format(resume_text=resume_text),
        max_tokens=3000,
    )
    personal = PersonalInfo(**data.get("personal", {}))
    job_preferences = JobPreferences(**data.get("job_preferences", {}))
    work_experience = [WorkExperience(**w) for w in data.get("work_experience", [])]
    education = [Education(**e) for e in data.get("education", [])]
    skills = data.get("skills", [])
    projects = [Project(**p) for p in data.get("projects", [])]

    return Profile(
        personal=personal,
        job_preferences=job_preferences,
        work_experience=work_experience,
        education=education,
        skills=skills,
        projects=projects,
    )
