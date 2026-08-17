from pypdf import PdfReader
from io import BytesIO
import logging

logger = logging.getLogger(__name__)


def extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        reader = PdfReader(BytesIO(file_bytes))
        pages = [p.extract_text() for p in reader.pages if p.extract_text()]
        return "\n".join(pages).strip()
    except Exception as e:
        logger.error(f"PDF extraction failed: {e}")
        raise ValueError("Could not read the uploaded PDF.")


def clean_resume_text(text: str) -> str:
    return "\n".join(line.strip() for line in text.splitlines() if line.strip())
