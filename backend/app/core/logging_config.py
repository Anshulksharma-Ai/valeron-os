"""
VALERON OS — Centralized Logging Configuration
Phase 4: Backend + AI Orchestration Systems

Production-grade structured logging with optional JSON output for observability.
"""

import logging
import logging.config
import sys
from typing import Any, Dict

from app.core.config import settings


class JsonFormatter(logging.Formatter):
    """Custom formatter that emits log records as JSON strings."""

    def format(self, record: logging.LogRecord) -> str:
        import json
        log_entry: Dict[str, Any] = {
            "timestamp": self.formatTime(record, self.datefmt),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        if record.exc_info and record.exc_info[1]:
            log_entry["exception"] = self.formatException(record.exc_info)
        return json.dumps(log_entry)


def setup_logging() -> None:
    """Configure the application logging infrastructure."""
    log_level = settings.LOG_LEVEL.upper()
    formatter: logging.Formatter

    if settings.LOG_FORMAT_JSON:
        formatter = JsonFormatter()
    else:
        formatter = logging.Formatter(
            fmt="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
            datefmt="%Y-%m-%dT%H:%M:%S",
        )

    # Console handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setLevel(log_level)
    console_handler.setFormatter(formatter)

    # Root logger
    root_logger = logging.getLogger()
    root_logger.setLevel(log_level)
    # Remove any default handlers to avoid duplicate logs
    root_logger.handlers.clear()
    root_logger.addHandler(console_handler)

    # Quiet down noisy third-party loggers in production
    if not settings.DEBUG:
        for noisy in ("uvicorn.access", "sqlalchemy.engine", "httpx"):
            logging.getLogger(noisy).setLevel(logging.WARNING)

    # Application-level logger
    app_logger = logging.getLogger("valeron")
    app_logger.setLevel(log_level)

    # Log the startup context
    app_logger.info(
        "Logging configured | level=%s | json=%s | environment=%s",
        log_level,
        settings.LOG_FORMAT_JSON,
        settings.ENVIRONMENT,
    )
