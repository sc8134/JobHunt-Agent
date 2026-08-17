# JobHunt Agent

<p align="center">
  <img src="docs/logo.svg" width="140" alt="JobHunt Agent logo" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-BUSL--1.1-orange" alt="License: BUSL-1.1" />
  <img src="https://img.shields.io/badge/view--only-no%20clone-red" alt="No Clone" />
  <img src="https://img.shields.io/badge/contributions-by%20invitation-blue" alt="Contributions by invitation" />
</p>

> **License notice:** This project is source-available under the [Business Source License 1.1](./LICENSE).
> You may **view** the code. You may **not** clone, fork, copy, redistribute, or use it in any project
> without explicit written permission from the author.

A job search agent built with LangGraph, spaCy, and sentence-transformers. You paste a resume and a goal, and it finds, ranks, and writes cover letters for the best matches — no LLM API key required.

## How it works

The agent runs five nodes in sequence via LangGraph:

1. **analyze_resume** — spaCy parses the resume, extracts skills, experience years, and infers target roles
2. **search_jobs** — hits Adzuna first, falls back to Tavily, then mock data if neither key is set
3. **rank_jobs** — sentence-transformers computes semantic similarity between resume and each job description, adds a bonus for skill overlap, scores 0–100
4. **generate_cover_letters** — template-based letters for the top 3 matches
5. **generate_report** — summary with top picks and next steps

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 16, React 19, Tailwind CSS |
| Backend | FastAPI, Python 3.11+ |
| Agent | LangGraph |
| NLP | spaCy `en_core_web_sm` |
| Embeddings | sentence-transformers (`BAAI/bge-small-en-v1.5`) |
| Job search | Adzuna API → Tavily → mock |
| PDF parsing | pypdf |

## Setup

### Backend

```bash
cd backend

pip install -r requirements.txt

# install spaCy model (direct download avoids rate-limit issues)
python -m pip install https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl

cp .env.example .env
# add your API keys to .env

python -m uvicorn app.main:app --reload
```

Swagger UI: http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:3000

## API keys

**Adzuna** (free) — https://developer.adzuna.com/
```
ADZUNA_APP_ID=...
ADZUNA_APP_KEY=...
```

**Tavily** (optional fallback) — https://tavily.com/
```
TAVILY_API_KEY=...
```

Works without any keys using built-in mock data.

## Notes

- First search downloads the embedding model (~130MB). Cached after that.
- Swap `EMBEDDING_MODEL` in `.env` to `BAAI/bge-base-en-v1.5` for better accuracy at the cost of speed.
- `.env` is gitignored — don't put keys in `.env.example`.
