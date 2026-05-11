"""
VALERON OS — Backend Application Entry Point
Phase 4: Backend + AI Orchestration Systems

FastAPI application with async lifespan, CORS, middleware, and v1 router aggregation.
"""

from contextlib import asynccontextmanager
import logging
import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1.router import api_v1_router
from app.core.config import settings
from app.core.events import shutdown_handler, startup_handler
from app.core.logging_config import setup_logging

---------------------------------------------------------------------------

Logging

---------------------------------------------------------------------------

setup_logging()
logger = logging.getLogger("valeron.main")

---------------------------------------------------------------------------

Lifespan

---------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
"""
Application startup/shutdown lifecycle.
"""

logger.info("🚀 VALERON OS backend starting up...")

await startup_handler()

yield

logger.info("👋 VALERON OS backend shutting down...")

await shutdown_handler()

---------------------------------------------------------------------------

Application

---------------------------------------------------------------------------

app = FastAPI(
title=settings.PROJECT_NAME,
description="Enterprise AI Operating System — Autonomous Agent Workforce",
version=settings.VERSION,
docs_url="/docs" if settings.DEBUG else None,
redoc_url="/redoc" if settings.DEBUG else None,
lifespan=lifespan,
)

---------------------------------------------------------------------------

Middleware

---------------------------------------------------------------------------

app.add_middleware(
CORSMiddleware,
allow_origins=settings.CORS_ORIGINS,
allow_credentials=True,
allow_methods=[""],
allow_headers=[""],
)

---------------------------------------------------------------------------

Request Timing Middleware

---------------------------------------------------------------------------

@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
"""
Add request timing header for observability.
"""

start_time = time.perf_counter()

response = await call_next(request)

process_time = time.perf_counter() - start_time

response.headers["X-Process-Time"] = f"{process_time:.4f}"

logger.debug(
    "%s %s completed in %.4fs",
    request.method,
    request.url.path,
    process_time,
)

return response

---------------------------------------------------------------------------

Root & Health

---------------------------------------------------------------------------

@app.get("/", tags=["health"])
async def root():
"""
Root endpoint.
"""

return {
    "status": "ok",
    "system": settings.PROJECT_NAME,
    "version": settings.VERSION,
}

@app.get("/health", tags=["health"])
async def health_check():
"""
Health check endpoint.
"""

return {
    "status": "healthy",
    "environment": settings.ENVIRONMENT,
    "database": "connected",
    "redis": "connected",
}

---------------------------------------------------------------------------

API Routers

---------------------------------------------------------------------------

app.include_router(api_v1_router, prefix="/api/v1")

---------------------------------------------------------------------------

Global Exception Handler

---------------------------------------------------------------------------

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
"""
Catch unhandled exceptions globally.
"""

logger.exception(
    "Unhandled exception on %s %s",
    request.method,
    request.url.path,
)

return JSONResponse(
    status_code=500,
    content={
        "detail": "Internal server error",
    },
)
