from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router
from app.core.config import get_settings
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Warm up the embedding model and spaCy at startup so the first API
    # request doesn't bear the cold-start cost (which can trigger timeouts).
    import asyncio
    loop = asyncio.get_event_loop()
    try:
        logger.info("[startup] warming up NLP models…")
        await loop.run_in_executor(None, _warmup)
        logger.info("[startup] models ready")
    except Exception as e:
        logger.warning(f"[startup] warmup failed (non-fatal): {e}")
    yield


def _warmup():
    from app.core.nlp import get_spacy, get_embedder
    get_spacy()
    embedder = get_embedder()
    # Encode a short dummy text to fully initialise the model graph
    embedder.encode(["warmup"], convert_to_tensor=True)

settings = get_settings()

app = FastAPI(
    title="JobHunt Agent API",
    version="1.0.0",
    lifespan=lifespan,
)

origins = [o.strip() for o in settings.allowed_origins.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins + ["*"] if settings.debug else origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)


@app.get("/")
async def root():
    return {"status": "running", "docs": "/docs"}
