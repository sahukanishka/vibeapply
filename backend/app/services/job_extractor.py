from app.services.openai_service import structured_completion
from app.models.schemas import JobContext, JobExtractRequest, JobExtractResponse

SYSTEM_PROMPT = """You are a job description parser. Extract key information from job posting text.
Return ONLY valid JSON. Be precise and accurate."""

USER_PROMPT_TEMPLATE = """Extract job information from the following text from a job application page.

Page Content:
{content}

Return JSON:
{{
  "company": "Company name",
  "title": "Job title",
  "description": "Full job description text",
  "key_requirements": ["requirement 1", "requirement 2"],
  "location": "Job location",
  "remote": true/false
}}"""


async def extract_job_context(request: JobExtractRequest) -> JobExtractResponse:
    content = request.page_text or request.html or ""
    if not content.strip():
        return JobExtractResponse()

    content = content[:8000]

    data = await structured_completion(
        system_prompt=SYSTEM_PROMPT,
        user_prompt=USER_PROMPT_TEMPLATE.format(content=content),
        max_tokens=1500,
    )

    return JobExtractResponse(
        company=data.get("company", ""),
        title=data.get("title", ""),
        description=data.get("description", ""),
        key_requirements=data.get("key_requirements", []),
        location=data.get("location", ""),
        remote=data.get("remote", False),
    )
