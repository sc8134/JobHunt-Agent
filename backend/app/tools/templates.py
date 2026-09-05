"""
templates.py — cover letter generation and final report.

Cover letters are personalised using:
  • The candidate's actual skills and experience years from resume analysis
  • Up to 3 key-strength sentences extracted from the resume
  • The specific job title, company, and matched/missing skills
  • The first 300 chars of the job description for context

The final report is structured with real data: skill gaps, salary ranges,
top matches, and actionable next-step advice.
"""

from typing import Dict, List, Any
import textwrap


# ──────────────────────────────────────────────────────────────────────────────
# Cover letter
# ──────────────────────────────────────────────────────────────────────────────

def generate_cover_letter(resume_analysis: Dict, job: Dict) -> Dict[str, Any]:
    skills: List[str]    = resume_analysis.get("skills", [])
    strengths: List[str] = resume_analysis.get("key_strengths", [])
    exp_years            = resume_analysis.get("experience_years")
    title: str           = job.get("title", "the role")
    company: str         = job.get("company", "your company")
    matched: List[str]   = job.get("matched_skills", [])
    missing: List[str]   = job.get("missing_skills", [])
    job_desc: str        = (job.get("description") or "")[:300]

    # — Pick the most relevant skills to highlight —
    # Prefer skills that actually appear in the job description
    highlight = matched[:4] if matched else skills[:4]
    highlight_str = (
        ", ".join(highlight[:-1]) + f" and {highlight[-1]}"
        if len(highlight) > 1
        else (highlight[0] if highlight else "modern software engineering practices")
    )

    # — Experience line —
    exp_line = (
        f"With {int(exp_years)}+ years of professional experience"
        if exp_years
        else "Throughout my career"
    )

    # — Pick best strength sentence —
    strength_sent = ""
    if strengths:
        # Use first strength that's not a single keyword
        for s in strengths:
            if len(s.split()) > 5:
                strength_sent = s.rstrip(".") + "."
                break
        if not strength_sent:
            strength_sent = strengths[0].rstrip(".") + "."

    # — Body paragraph: reference something in the job description —
    job_context = ""
    if job_desc:
        # Pull the first coherent sentence from the desc for context
        first_sent = job_desc.split(".")[0].strip()
        if len(first_sent.split()) >= 6:
            job_context = (
                f"Your posting mentions {first_sent.lower().rstrip('.')},"
                " which aligns closely with the work I've been doing.\n\n"
            )

    # — Skill gap acknowledgement (only if meaningful) —
    gap_line = ""
    if missing and len(missing) <= 2:
        gap_line = (
            f"I'm actively expanding into {' and '.join(missing)}"
            " and pick up new technologies quickly.\n\n"
        )

    content = textwrap.dedent(f"""\
        Dear Hiring Manager,

        I'm excited to apply for the {title} position at {company}.

        {exp_line}, I've built a strong foundation in {highlight_str}. \
{strength_sent}

        {job_context}\
I'm drawn to {company} because this role sits at the intersection of the \
problems I find most meaningful. {gap_line}\
I'd welcome the chance to talk about how my background maps to what you're \
building — and how I can add value from day one.

        Thank you for your time.

        Best regards""")

    # — Talking points —
    key_points: List[str] = []
    if matched:
        key_points.append(
            f"Open with your {matched[0]} experience — it directly matches the job requirements."
        )
    if len(matched) > 1:
        key_points.append(
            f"Quantify impact: include a concrete metric around your {matched[1]} work."
        )
    if missing:
        key_points.append(
            f"Address the skill gap ({', '.join(missing[:2])}) proactively — "
            "show you're already learning it."
        )
    if exp_years:
        key_points.append(
            f"Mention your {int(exp_years)}+ years of experience early to establish seniority."
        )
    key_points.append(
        "Close with a specific ask: 'I'd love 20 minutes to discuss this role.'"
    )

    return {
        "job_title": title,
        "company": company,
        "content": content,
        "key_points": key_points[:5],
    }


# ──────────────────────────────────────────────────────────────────────────────
# Final report
# ──────────────────────────────────────────────────────────────────────────────

def generate_final_report(goal: str, ranked_jobs: List[Dict], analysis: Dict) -> str:
    if not ranked_jobs:
        return (
            f"No strong matches found for '{goal}'.\n\n"
            "Suggestions:\n"
            "  • Try a broader goal (e.g. 'software engineer' instead of a specific stack)\n"
            "  • Add more detail to your resume — skills, projects, and tools\n"
            "  • Check that your API keys are configured to fetch live listings"
        )

    skills: List[str]  = analysis.get("skills", [])
    exp_years          = analysis.get("experience_years")
    target_roles       = analysis.get("target_roles", [])

    top             = ranked_jobs[0]
    top_pct         = top.get("match_percentage", 0)
    avg_pct         = round(sum(j.get("match_percentage", 0) for j in ranked_jobs) / len(ranked_jobs))
    excellent_count = sum(1 for j in ranked_jobs if j.get("fit_score") == "excellent")
    good_count      = sum(1 for j in ranked_jobs if j.get("fit_score") == "good")

    # Collect all missing skills across top jobs (frequency ranked)
    from collections import Counter
    gap_counter: Counter = Counter()
    for job in ranked_jobs[:6]:
        for sk in job.get("missing_skills", []):
            gap_counter[sk] += 1
    top_gaps = [sk for sk, _ in gap_counter.most_common(5)]

    # Salary insights
    salaries = [j.get("salary") for j in ranked_jobs if j.get("salary")]

    # ── Build report sections ──────────────────────────────────────────────
    lines: List[str] = []

    lines += [
        "═══════════════════════════════════════",
        f"  Job Search Report — {goal}",
        "═══════════════════════════════════════",
        "",
    ]

    # Candidate snapshot
    lines += ["── Candidate Snapshot ──────────────────", ""]
    if exp_years:
        lines.append(f"  Experience : {int(exp_years)}+ years")
    if target_roles:
        lines.append(f"  Best fit   : {', '.join(target_roles[:3])}")
    if skills:
        lines.append(f"  Top skills : {', '.join(skills[:8])}")
    lines.append("")

    # Match overview
    lines += [
        "── Match Overview ──────────────────────",
        "",
        f"  Jobs ranked  : {len(ranked_jobs)}",
        f"  Avg. fit     : {avg_pct}%",
        f"  Excellent    : {excellent_count}  ·  Good : {good_count}",
        "",
    ]

    # Top picks
    lines += ["── Top Picks ───────────────────────────", ""]
    for i, job in enumerate(ranked_jobs[:5], 1):
        sal_str = f"  {job['salary']}" if job.get("salary") else ""
        lines.append(
            f"  {i}. {job.get('title')} @ {job.get('company')}"
            f" — {job.get('match_percentage')}% match{sal_str}"
        )
        if job.get("matched_skills"):
            lines.append(
                f"     Skills aligned: {', '.join(job['matched_skills'][:4])}"
            )
    lines.append("")

    # Salary insights (if any data)
    if salaries:
        lines += [
            "── Salary Insights ─────────────────────",
            "",
        ]
        for sal in salaries[:4]:
            lines.append(f"  • {sal}")
        lines.append("")

    # Skill gap analysis
    if top_gaps:
        lines += [
            "── Skill Gaps (seen across top listings) ─",
            "",
        ]
        for sk in top_gaps:
            count = gap_counter[sk]
            lines.append(f"  • {sk}  (appears in {count}/{min(6,len(ranked_jobs))} top jobs)")
        lines.append("")

    # Fit assessment
    lines += ["── Fit Assessment ──────────────────────", ""]
    if top_pct >= 78:
        lines.append("  ✓ Strong fit — your profile closely matches the top listings.")
    elif top_pct >= 58:
        lines.append("  ~ Good fit — a few skill additions would make your profile stand out.")
    else:
        lines.append("  ✗ Moderate fit — consider closing skill gaps before applying.")
    lines.append("")

    # Next steps
    lines += [
        "── Recommended Next Steps ──────────────",
        "",
        "  1. Apply to the top 3 matches today — use the generated cover letters.",
        "  2. Tailor each cover letter with a specific company reference.",
    ]
    if top_gaps:
        lines.append(
            f"  3. Prioritise learning: {top_gaps[0]}"
            + (f" and {top_gaps[1]}" if len(top_gaps) > 1 else "")
            + " — requested in most listings."
        )
    lines += [
        "  4. Track your applications in a spreadsheet or Notion board.",
        "  5. Follow up after 5–7 business days if you don't hear back.",
        "",
    ]

    return "\n".join(lines)
