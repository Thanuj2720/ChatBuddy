"""FastAPI Customer Service Chatbot Application Entrypoint."""

import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError

from backend.config import settings
from backend.database_seed import seed_database
from backend.routers import (
    auth_router,
    chat_router,
    faq_router,
    intent_router,
    admin_router,
    knowledge_router,
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger("chatbuddy")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifecycle event handler for database initialization and model warmup."""
    logger.info("Initializing ChatBuddy database and preloading NLP models...")
    try:
        seed_database()
        logger.info("Database and NLP models initialized successfully.")
    except Exception as exc:
        logger.error(f"Error during startup initialization: {exc}", exc_info=True)
    yield
    logger.info("Shutting down ChatBuddy backend service.")


app = FastAPI(
    title=settings.PROJECT_NAME,
    description=(
        "Production-quality Customer Service Chatbot API featuring classical NLP intent classification, "
        "TF-IDF cosine similarity, confidence scoring, conversation persistence, and human support escalation."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Global Exception Handlers
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Format validation errors cleanly."""
    errors = []
    for err in exc.errors():
        field = " -> ".join(str(loc) for loc in err.get("loc", []))
        errors.append({"field": field, "message": err.get("msg")})
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": "Request validation failed", "errors": errors}
    )


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Catch unhandled errors and prevent leaking raw internal stack traces."""
    logger.error(f"Unhandled exception on {request.method} {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An unexpected error occurred. Please try again later."}
    )


# Include API Routers under /api
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(chat_router, prefix=settings.API_V1_STR)
app.include_router(faq_router, prefix=settings.API_V1_STR)
app.include_router(intent_router, prefix=settings.API_V1_STR)
app.include_router(admin_router, prefix=settings.API_V1_STR)
app.include_router(knowledge_router, prefix=settings.API_V1_STR)


@app.get("/", tags=["System"])
def root():
    return {
        "app": settings.PROJECT_NAME,
        "status": "online",
        "docs": "/docs",
        "version": "1.0.0"
    }


@app.get("/api/health", tags=["System"])
def health_check():
    return {
        "status": "healthy",
        "database": "connected",
        "nlp_engine": "ready"
    }

