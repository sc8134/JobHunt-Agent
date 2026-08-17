from functools import lru_cache
import spacy
from sentence_transformers import SentenceTransformer, util
from typing import List, Dict, Any
import logging
import re

logger = logging.getLogger(__name__)

SKILLS = {
    "python", "javascript", "typescript", "react", "next.js", "node.js", "fastapi",
    "flask", "django", "postgresql", "mongodb", "redis", "docker", "kubernetes",
    "aws", "azure", "gcp", "tailwind", "html", "css", "git", "ci/cd", "linux",
    "machine learning", "deep learning", "nlp", "llm", "langchain", "langgraph",
    "express", "nestjs", "graphql", "rest", "api", "microservices",
    "system design", "distributed systems", "sql", "nosql", "prisma", "supabase",
    "vercel", "nginx", "prometheus", "grafana", "kafka", "spark", "airflow"
}


@lru_cache()
def get_spacy():
    return spacy.load("en_core_web_sm")


@lru_cache()
def get_embedder():
    from app.core.config import get_settings
    model = get_settings().embedding_model
    logger.info(f"Loading embedding model: {model}")
    return SentenceTransformer(model)


def extract_skills(text: str) -> List[str]:
    found = {s for s in SKILLS if s in text.lower()}
    return sorted(found)


def analyze_resume(text: str) -> Dict[str, Any]:
    doc = get_spacy()(text)
    skills = extract_skills(text)

    years_found = re.findall(r"(\d+)\+?\s*(?:years?|yrs?)", text.lower())
    experience_years = float(max(int(y) for y in years_found)) if years_found else None

    sentences = [s.text.strip() for s in doc.sents if len(s.text.strip()) > 40][:5]
    summary = " ".join(sentences[:2]) if sentences else text[:300]

    return {
        "skills": skills,
        "experience_years": experience_years,
        "summary": summary,
        "key_strengths": sentences[:4] if sentences else skills[:5],
        "target_roles": _infer_roles(skills),
    }


def _infer_roles(skills: List[str]) -> List[str]:
    s = set(skills)
    roles = []
    if s & {"react", "typescript", "next.js", "javascript"}:
        roles += ["Full Stack Developer", "Frontend Engineer"]
    if s & {"python", "fastapi", "flask", "django"}:
        roles += ["Backend Engineer", "Python Developer"]
    if s & {"docker", "kubernetes", "aws", "ci/cd"}:
        roles.append("DevOps Engineer")
    if s & {"machine learning", "nlp", "llm", "deep learning"}:
        roles += ["AI Engineer", "ML Engineer"]
    return roles[:5] or ["Software Engineer", "Full Stack Developer"]


def compute_similarity(resume_text: str, job_description: str) -> float:
    embedder = get_embedder()
    embeddings = embedder.encode(
        [resume_text[:2000], job_description[:1500]],
        convert_to_tensor=True
    )
    score = util.cos_sim(embeddings[0], embeddings[1]).item()
    return max(0, min(100, int((score + 0.2) * 80)))


def rank_jobs(resume_text: str, jobs: List[Dict], top_k: int = 8) -> List[Dict]:
    resume_skills = set(extract_skills(resume_text))
    ranked = []

    for job in jobs:
        desc = job.get("description", "") or job.get("title", "")
        sim = compute_similarity(resume_text, desc)
        overlap = len(resume_skills & set(extract_skills(desc + " " + job.get("title", ""))))
        score = min(100, sim + min(15, overlap * 3))

        fit = "excellent" if score >= 75 else "good" if score >= 60 else "fair" if score >= 45 else "poor"

        ranked.append({
            **job,
            "match_percentage": score,
            "fit_score": fit,
            "fit_reason": f"{sim}% semantic match · {overlap} shared skills",
        })

    ranked.sort(key=lambda x: x["match_percentage"], reverse=True)
    return ranked[:top_k]
