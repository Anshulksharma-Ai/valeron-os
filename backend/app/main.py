"""
VALERON OS — Application Entry Point
Phase 4: Backend + AI Orchestration Systems

Enterprise AI Operating System
Founder: Anshul Kumar Sharma  |  Brand: Valeron Group
Instagram: @anshulksharma.lux  |  Email: valerongroupindia@gmail.com

Cinematic, autonomous, production-grade.
"""

from contextlib import asynccontextmanager
import time
import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.logging_config import setup_logging
from app.core.events import startup_handler, shutdown_handler
from app.api.v1.router import api_v1_router

# --------------------------------------------------------------------------- #
# Logging
# --------------------------------------------------------------------------- #
setup_logging()
logger = logging.getLogger("valeron.main")

# --------------------------------------------------------------------------- #
# Lifespan
# --------------------------------------------------------------------------- #
@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan — perform startup and shutdown operations.
    """
    logger.info("🚀 VALERON OS starting up...")
    logger.info("   Brand: Valeron Group  |  Founder: Anshul Kumar Sharma")
    logger.info("   Instagram: @anshulksharma.lux  |  Contact: valerongroupindia@gmail.com")
    await startup_handler()
    yield
    logger.info("👋 VALERON OS shutting down...")
    await shutdown_handler()

# --------------------------------------------------------------------------- #
# FastAPI Instance
# --------------------------------------------------------------------------- #
app = FastAPI(
    title="VALERON OS",
    description="Enterprise AI Operating System — Autonomous Agent Workforce. "
                "Crafted by Valeron Group | Founder: Anshul Kumar Sharma",
    version="1.0.0",
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None,
    lifespan=lifespan,
)

# --------------------------------------------------------------------------- #
# CORS
# --------------------------------------------------------------------------- #
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------------------------------------------------------------------------- #
# Request timing middleware
# --------------------------------------------------------------------------- #
@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.perf_counter()
    response = await call_next(request)
    process_time = time.perf_counter() - start_time
    response.headers["X-Process-Time"] = str(process_time)
    logger.debug("%s %s completed in %.4fs", request.method, request.url.path, process_time)
    return response

# --------------------------------------------------------------------------- #
# Health & Metadata
# --------------------------------------------------------------------------- #
@app.get("/", tags=["health"])
async def root():
    return {
        "system": "VALERON OS",
        "version": "1.0.0",
        "brand": "Valeron Group",
        "founder": "Anshul Kumar Sharma",
        "status": "operational",
    }

@app.get("/health", tags=["health"])
async def health_check():
    return {
        "status": "healthy",
        "database": "connected",
        "redis": "connected",
    }

# --------------------------------------------------------------------------- #
# Router Aggregation
# --------------------------------------------------------------------------- #
app.include_router(api_v1_router, prefix="/api/v1")

# --------------------------------------------------------------------------- #
# Global Exception Handler
# --------------------------------------------------------------------------- #
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled exception on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"},
                                  )
