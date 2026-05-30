from app.services.openai_service import structured_completion
from app.models.schemas import (
    FormFieldInput,
    Profile,
    JobContext,
    FieldMapping,
    GeneratedResponse,
)

SYSTEM_PROMPT = """You are an expert at matching job applicant profiles to application form fields.
You analyze form fields and determine what value from the user's profile should fill each field.
For simple fields (name, email, etc.), provide the direct value from the profile.
For open-ended questions, mark them as "generated" to be handled separately.
Return ONLY valid JSON matching the exact format specified."""

USER_PROMPT_TEMPLATE = """Map the following form fields to values from the candidate's profile.

Candidate Profile:
{profile_json}

Form Fields:
{fields_json}

{job_context_section}

Instructions:
1. For each form field, determine the best value from the profile.
2. For simple fields (name, email, phone, location, LinkedIn, GitHub, text inputs asking for specific facts), set field_type to "direct" and provide the value.
3. For open-ended questions (textarea fields asking "why", "describe", "tell us about", "what is your experience with", etc.), set field_type to "generated" and set value to empty string.
4. For select/dropdown fields, match the best option from the available options.
5. For checkbox groups, determine which options should be checked based on profile skills/experience.
6. Set confidence between 0.0 and 1.0 based on how sure you are about the mapping.
7. List field IDs that couldn't be mapped in unmapped_fields.

Return JSON:
{{
  "field_mappings": [
    {{
      "id": "field_id",
      "value": "mapped value",
      "confidence": 0.95,
      "field_type": "direct" // or "generated"
    }}
  ],
  "unmapped_fields": ["field_id_1", "field_id_2"]
}}"""


def _format_job_context(job: JobContext | None) -> str:
    if not job or not any([job.company, job.title, job.description]):
        return ""
    return f"""Job Context:
Company: {job.company or 'Unknown'}
Title: {job.title or 'Unknown'}
Description: {job.description or 'Not provided'}"""


async def analyze_and_map_form(
    profile: Profile,
    form_fields: list[FormFieldInput],
    job_context: JobContext | None = None,
) -> list[FieldMapping]:
    profile_json = profile.model_dump_json(indent=2)
    fields_json = [f.model_dump() for f in form_fields]
    fields_json_str = __import__("json").dumps(fields_json, indent=2)

    data = await structured_completion(
        system_prompt=SYSTEM_PROMPT,
        user_prompt=USER_PROMPT_TEMPLATE.format(
            profile_json=profile_json,
            fields_json=fields_json_str,
            job_context_section=_format_job_context(job_context),
        ),
        max_tokens=3000,
    )

    mappings = []
    for m in data.get("field_mappings", []):
        mappings.append(FieldMapping(**m))

    return mappings
