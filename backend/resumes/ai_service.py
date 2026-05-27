"""AI helpers for resume content — uses OpenAI when configured, otherwise safe fallbacks."""

from django.conf import settings


def _openai_client():
    if not settings.OPENAI_API_KEY:
        return None
    try:
        from openai import OpenAI

        return OpenAI(api_key=settings.OPENAI_API_KEY)
    except Exception:
        return None


def _chat(system: str, user: str) -> str:
    client = _openai_client()
    if not client:
        return ""

    response = client.chat.completions.create(
        model=settings.OPENAI_MODEL,
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        temperature=0.7,
        max_tokens=800,
    )
    return (response.choices[0].message.content or "").strip()


def enhance_summary(current_summary: str, profession: str = "", skills: list | None = None) -> str:
    skills_text = ", ".join(skills or [])
    prompt = f"""Profession: {profession or "Not specified"}
Skills: {skills_text or "Not specified"}
Current summary:
{current_summary or "(empty)"}

Rewrite as a compelling 3–4 sentence professional summary. Return only the summary text."""

    result = _chat(
        "You are an expert resume writer. Write concise, ATS-friendly professional summaries.",
        prompt,
    )
    if result:
        return result

    base = current_summary.strip() if current_summary else ""
    if base:
        return (
            f"{base} Dedicated professional with strong expertise in "
            f"{skills_text or 'relevant technologies'}, focused on delivering measurable impact."
        )
    return (
        f"Results-driven {profession or 'professional'} with proven experience delivering "
        f"high-quality work. Skilled in {skills_text or 'modern tools and best practices'}. "
        "Seeking opportunities to contribute to innovative teams."
    )


def enhance_experience_description(description: str, position: str = "", company: str = "") -> str:
    prompt = f"""Role: {position} at {company}
Current bullets/description:
{description or "(empty)"}

Improve using strong action verbs and quantifiable impact where reasonable. Return only the improved text."""

    result = _chat(
        "You are an expert resume writer. Improve job descriptions for clarity and impact.",
        prompt,
    )
    if result:
        return result

    if description and description.strip():
        return description.strip()
    return (
        f"Contributed to key initiatives as {position or 'team member'} at {company or 'the organization'}, "
        "collaborating cross-functionally to deliver reliable, scalable solutions."
    )


def suggest_skills(profession: str = "", experience: list | None = None, limit: int = 12) -> list[str]:
    exp_text = "\n".join(
        f"- {e.get('position', '')} at {e.get('company', '')}: {e.get('description', '')[:200]}"
        for e in (experience or [])[:5]
    )
    prompt = f"""Profession: {profession}
Experience:
{exp_text or "None"}

Suggest {limit} relevant technical and soft skills as a comma-separated list only."""

    result = _chat(
        "You suggest resume skills that match a candidate's background. Output comma-separated skills only.",
        prompt,
    )
    if result:
        return [s.strip() for s in result.split(",") if s.strip()][:limit]

    defaults = ["Communication", "Problem Solving", "Team Collaboration", "Time Management"]
    if profession:
        defaults = [profession, *defaults]
    return defaults[:limit]


def parse_pdf_text(text: str) -> dict:
    """Basic structured extraction from uploaded PDF text (AI-assisted when available)."""
    prompt = f"""Extract resume data from this text into JSON with keys:
personal_info (full_name, email, phone, location, linkedin, website, profession),
professional_summary, skills (array), experience (array of company, position, start_date, end_date, description, is_current),
education (array of institution, degree, field, graduation_date, gpa),
project (array of name, type, description).

Use empty strings/lists when unknown. Dates as YYYY-MM. Return valid JSON only.

Resume text:
{text[:12000]}"""

    result = _chat(
        "You extract structured resume data from raw text. Respond with valid JSON only.",
        prompt,
    )
    if result:
        import json

        try:
            cleaned = result.strip()
            if cleaned.startswith("```"):
                cleaned = cleaned.split("\n", 1)[-1].rsplit("```", 1)[0]
            return json.loads(cleaned)
        except (json.JSONDecodeError, ValueError):
            pass

    return {
        "personal_info": {},
        "professional_summary": text[:500] if text else "",
        "skills": [],
        "experience": [],
        "education": [],
        "project": [],
    }
