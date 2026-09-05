from functools import lru_cache
import re
import spacy
from sentence_transformers import SentenceTransformer, util
from typing import List, Dict, Any, Set
import logging

logger = logging.getLogger(__name__)

# Ordered by specificity — longer/more-specific phrases must come first so that
# "next.js" is matched before a shorter token inside it would be.
SKILLS: List[str] = sorted([
    # Languages
    "python", "javascript", "typescript", "java", "c++", "c#", "go", "rust",
    "kotlin", "swift", "ruby", "php", "scala", "r",
    # Frontend
    "react", "next.js", "vue.js", "svelte", "angular", "redux", "tailwind",
    "html", "css", "sass", "webpack", "vite",
    # Backend / frameworks
    "node.js", "fastapi", "flask", "django", "express", "nestjs", "spring boot",
    "rails", "laravel",
    # Databases
    "postgresql", "mysql", "mongodb", "redis", "sqlite", "elasticsearch",
    "cassandra", "dynamodb", "firebase", "supabase", "prisma",
    # Cloud / infra
    "aws", "azure", "gcp", "docker", "kubernetes", "terraform", "ansible",
    "nginx", "linux", "ci/cd", "github actions", "jenkins",
    # Data / AI
    "machine learning", "deep learning", "nlp", "llm", "langchain", "langgraph",
    "pytorch", "tensorflow", "scikit-learn", "pandas", "numpy",
    "spark", "airflow", "kafka", "dbt",
    # Practices / architecture
    "graphql", "rest", "grpc", "microservices", "system design",
    "distributed systems", "sql", "nosql", "api", "git",
    "prometheus", "grafana", "datadog",
], key=len, reverse=True)  # longest first — greedy match wins


@lru_cache()
def get_spacy():
    return spacy.load("en_core_web_sm")


@lru_cache()
def get_embedder():
    from app.core.config import get_settings
    model = get_settings().embedding_model
    logger.info(f"Loading embedding model: {model}")
    return SentenceTransformer(model)


def _skill_pattern(skill: str) -> re.Pattern:
    """Return a compiled regex that matches the skill as a whole token/phrase."""
    escaped = re.escape(skill)
    # For single-word skills use word boundaries; for multi-word phrases the
    # surrounding spaces are enough because partial internal matches are fine.
    if " " in skill:
        return re.compile(rf"(?<!\w){escaped}(?!\w)", re.IGNORECASE)
    return re.compile(rf"\b{escaped}\b", re.IGNORECASE)


# Pre-compile all patterns once at module load.
_SKILL_PATTERNS: List[tuple] = [(s, _skill_pattern(s)) for s in SKILLS]


def extract_skills(text: str) -> List[str]:
    """Extract skills using word-boundary-safe regex matching."""
    found: Set[str] = set()
    for skill, pattern in _SKILL_PATTERNS:
        if pattern.search(text):
            found.add(skill)
    return sorted(found)


def analyze_resume(text: str) -> Dict[str, Any]:
    doc = get_spacy()(text)
    skills = extract_skills(text)

    # Extract years of experience — take the highest explicit number mentioned.
    years_found = re.findall(r"(\d+)\+?\s*(?:years?|yrs?)", text, re.IGNORECASE)
    experience_years = float(max(int(y) for y in years_found)) if years_found else None

    # Build a summary from the first two substantial sentences.
    sentences = [s.text.strip() for s in doc.sents if len(s.text.strip()) > 40]
    summary = " ".join(sentences[:2]) if sentences else text[:300]

    # Named entities that look like organisations = companies worked at.
    orgs = list({ent.text for ent in doc.ents if ent.label_ == "ORG"})[:6]

    return {
        "skills": skills,
        "experience_years": experience_years,
        "summary": summary,
        "key_strengths": sentences[:4] if sentences else skills[:4],
        "target_roles": _infer_roles(skills),
        "companies": orgs,
    }


def _infer_roles(skills: List[str]) -> List[str]:
    s = set(skills)
    roles: List[str] = []
    if s & {"react", "typescript", "next.js", "javascript", "vue.js", "svelte"}:
        roles += ["Full Stack Developer", "Frontend Engineer"]
    if s & {"python", "fastapi", "flask", "django", "node.js", "spring boot"}:
        roles += ["Backend Engineer", "Python Developer"]
    if s & {"docker", "kubernetes", "aws", "azure", "gcp", "terraform", "ci/cd"}:
        roles.append("DevOps / Cloud Engineer")
    if s & {"machine learning", "nlp", "llm", "deep learning", "pytorch", "tensorflow"}:
        roles += ["AI Engineer", "ML Engineer"]
    if s & {"spark", "airflow", "kafka", "dbt", "pandas", "numpy"}:
        roles.append("Data Engineer")
    return list(dict.fromkeys(roles))[:5] or ["Software Engineer", "Full Stack Developer"]


def compute_similarity(resume_text: str, job_description: str) -> float:
    """
    Cosine similarity via sentence-transformers.

    The raw cosine value for semantically related texts typically sits in
    [0.5, 0.95].  We linearly re-scale [0.4, 0.95] → [0, 100] so that a
    genuinely poor match scores near 0 and a near-perfect match scores ~100,
    without artificially inflating middling matches.
    """
    embedder = get_embedder()
    # Use a richer context window but not so large it dilutes the signal.
    a = resume_text[:3000]
    b = job_description[:2000]
    embeddings = embedder.encode([a, b], convert_to_tensor=True)
    cos = util.cos_sim(embeddings[0], embeddings[1]).item()

    LOW, HIGH = 0.40, 0.95
    scaled = (cos - LOW) / (HIGH - LOW)
    return round(max(0.0, min(1.0, scaled)) * 100)


def rank_jobs(resume_text: str, jobs: List[Dict], top_k: int = 8) -> List[Dict]:
    resume_skills = set(extract_skills(resume_text))
    ranked = []

    for job in jobs:
        title = job.get("title", "")
        desc  = job.get("description", "") or title
        # Feed title + description so short job posts still get a reasonable score.
        combined = f"{title}. {desc}"

        semantic_score = compute_similarity(resume_text, combined)

        job_skills   = set(extract_skills(combined))
        matched      = resume_skills & job_skills
        missing      = job_skills - resume_skills
        overlap_cnt  = len(matched)

        # Skill bonus: each matched skill adds up to 2 pts, capped at 20.
        skill_bonus = min(20, overlap_cnt * 2)
        # Mild penalty for completely unrecognised skill sets in a rich job post.
        penalty = 5 if len(job_skills) > 4 and overlap_cnt == 0 else 0

        score = min(100, max(0, semantic_score + skill_bonus - penalty))

        fit = (
            "excellent" if score >= 78 else
            "good"      if score >= 58 else
            "fair"      if score >= 38 else
            "poor"
        )

        # Human-readable fit reason
        if matched:
            fit_reason = f"Matched: {', '.join(sorted(matched)[:5])}"
            if missing:
                fit_reason += f" · Missing: {', '.join(sorted(missing)[:3])}"
        else:
            fit_reason = "No direct skill overlap — based on semantic similarity"

        ranked.append({
            **job,
            "match_percentage": score,
            "fit_score": fit,
            "fit_reason": fit_reason,
            "matched_skills": sorted(matched),
            "missing_skills": sorted(missing)[:5],
        })

    ranked.sort(key=lambda x: x["match_percentage"], reverse=True)
    return ranked[:top_k]
