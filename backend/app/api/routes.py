from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from app.models.schemas import JobSearchRequest, JobSearchResponse, JobResult, CoverLetter
from app.pipeline import run_jobhunt_pipeline
from app.tools.resume import extract_text_from_pdf, clean_resume_text
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/v1", tags=["jobhunt"])


@router.post("/search", response_model=JobSearchResponse)
async def search(request: JobSearchRequest):
    try:
        result = run_jobhunt_pipeline(
            resume_text=request.resume_text,
            goal=request.goal,
            max_jobs=request.max_jobs,
        )
        return JobSearchResponse(
            success=True,
            ranked_jobs=[JobResult(**j) for j in result["ranked_jobs"]],
            cover_letters=[CoverLetter(**c) for c in result["cover_letters"]],
            final_report=result["final_report"],
        )
    except Exception as e:
        logger.exception("pipeline failed")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/search-with-resume", response_model=JobSearchResponse)
async def search_with_resume(
    file: UploadFile = File(...),
    goal: str = Form(...),
    max_jobs: int = Form(8),
):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    try:
        raw = await file.read()
        text = clean_resume_text(extract_text_from_pdf(raw))

        if len(text) < 80:
            raise HTTPException(status_code=400, detail="Couldn't extract enough text from the PDF.")

        return await search(JobSearchRequest(resume_text=text, goal=goal, max_jobs=max_jobs))
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("resume upload failed")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/health")
async def health():
    return {"status": "ok"}
