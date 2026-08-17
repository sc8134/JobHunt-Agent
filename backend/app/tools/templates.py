from typing import Dict, List, Any


def generate_cover_letter(resume_analysis: Dict, job: Dict) -> Dict[str, Any]:
    skills = resume_analysis.get("skills", [])[:6]
    strengths = resume_analysis.get("key_strengths", [])[:3]
    title = job.get("title", "the role")
    company = job.get("company", "your company")

    skill_str = ", ".join(skills) if skills else "modern web technologies"
    strength_str = strengths[0] if strengths else "a strong technical foundation"

    content = f"""Dear Hiring Manager,

I'm writing to apply for the {title} position at {company}.

My background includes hands-on experience with {skill_str}. {strength_str}

I'm drawn to this role because it matches what I've been building toward — scalable software that ships and makes an impact. I'd love to talk about how I can contribute to what you're working on at {company}.

Thanks for your time.

Best regards"""

    return {
        "job_title": title,
        "company": company,
        "content": content,
        "key_points": [
            f"Lead with {skills[0]} experience" if skills else "Lead with most relevant experience",
            f"Mention {skills[1]} work" if len(skills) > 1 else "Highlight a past project",
            "Reference something specific about the company",
            "Close with a clear ask for next steps",
        ],
    }


def generate_final_report(goal: str, ranked_jobs: List[Dict], analysis: Dict) -> str:
    if not ranked_jobs:
        return f"No strong matches for '{goal}'. Try a broader goal or add more skills to your resume."

    lines = [
        f"Job Search Report — {goal}",
        "",
        f"Found {len(ranked_jobs)} matches after semantic ranking.",
        "",
        "Top picks:",
    ]

    for i, job in enumerate(ranked_jobs[:4], 1):
        lines.append(
            f"  {i}. {job.get('title')} @ {job.get('company')} "
            f"— {job.get('match_percentage')}% match"
        )

    lines += [
        "",
        "Next steps:",
        "  • Apply to the top matches first",
        "  • Tailor each application using the cover letter key points",
        "  • If scores are low, fill gaps in your resume with missing skills from the job descriptions",
    ]

    return "\n".join(lines)
