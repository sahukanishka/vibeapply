from app.services.openai_service import structured_completion
from app.models.schemas import Profile, JobContext, GeneratedResponse

SYSTEM_PROMPT = """You are an expert career coach and job application assistant. 
Your task is to generate compelling, tailored responses to job application questions.
Use the candidate's profile/resume and the job context to craft honest, specific answers.
Keep responses professional, concise, and genuine. Do not fabricate experience.
Use specific details from the candidate's profile to make responses authentic."""

USER_PROMPT_TEMPLATE = """Generate a tailored response for this job application question.

Candidate Profile:
{profile_json}

{job_context_section}

Form Label: {label}
Question: {question}
Maximum Length: {max_length} words

Instructions:
1. Use specific details from the candidate's actual experience.
2. Reference the job context (company, role, description) when relevant.
3. Keep the response concise and under {max_length} words.
4. Make it sound natural and human-written, not AI-generated.
5. Include specific accomplishments, technologies, or projects from the profile when relevant.
6. If the question asks about interest in the role, connect the candidate's experience to what the company does.

Return JSON:
{{
  "response": "Your generated response here",
  "confidence": 0.85
}}"""


def _format_profile_for_prompt(profile: Profile) -> str:
    parts = []
    p = profile.personal
    parts.append(f"Name: {p.name}")
    parts.append(f"Current/Most Recent Role: {profile.work_experience[0].title if profile.work_experience else 'Not specified'}")
    parts.append(f"Summary: {p.summary}")

    if profile.work_experience:
        parts.append("\nWork Experience:")
        for i, w in enumerate(profile.work_experience):
            parts.append(f"  {i+1}. {w.title} at {w.company} ({w.start_date} - {w.end_date or 'Present'})")
            if w.description:
                parts.append(f"     {w.description}")

    if profile.education:
        parts.append("\nEducation:")
        for e in profile.education:
            parts.append(f"  - {e.degree} in {e.field} from {e.school}")

    if profile.skills:
        parts.append(f"\nSkills: {', '.join(profile.skills)}")

    if profile.projects:
        parts.append("\nProjects:")
        for proj in profile.projects:
            parts.append(f"  - {proj.name}: {proj.description}")

    return "\n".join(parts)


def _format_job_context(job: JobContext | None) -> str:
    if not job or not any([job.company, job.title, job.description]):
        return ""
    parts = []
    if job.company:
        parts.append(f"Company: {job.company}")
    if job.title:
        parts.append(f"Role: {job.title}")
    if job.description:
        parts.append(f"Job Description: {job.description}")
    return "\n".join(parts)


async def generate_response(
    profile: Profile,
    question: str,
    label: str = "",
    job_context: JobContext | None = None,
    max_length: int = 300,
) -> GeneratedResponse:
    profile_text = _format_profile_for_prompt(profile)
    job_text = _format_job_context(job_context)

    data = await structured_completion(
        system_prompt=SYSTEM_PROMPT,
        user_prompt=USER_PROMPT_TEMPLATE.format(
            profile_json=profile_text,
            job_context_section=job_text,
            label=label,
            question=question,
            max_length=max_length,
        ),
        max_tokens=2000,
        temperature=0.5,
    )

    return GeneratedResponse(
        id="",
        question=question,
        response=data.get("response", ""),
        confidence=data.get("confidence", 0.0),
    )


async def generate_all_responses(
    profile: Profile,
    generated_fields: list[dict],
    job_context: JobContext | None = None,
) -> list[GeneratedResponse]:
    responses = []
    for field in generated_fields:
        resp = await generate_response(
            profile=profile,
            question=field.get("question", field.get("label", "")),
            label=field.get("label", ""),
            job_context=job_context,
        )
        resp.id = field.get("id", "")
        responses.append(resp)
    return responses
