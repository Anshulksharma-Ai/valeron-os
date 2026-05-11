"""
VALERON OS — API v1 Router Aggregation
Phase 4: Backend + AI Orchestration Systems

Central router for all v1 endpoints. Imports route modules and includes their routers.
"""

from fastapi import APIRouter

# --------------------------------------------------------------------------- #
# Import route modules (each exposes a router)
# --------------------------------------------------------------------------- #
from app.api.v1.auth import router as auth_router
from app.api.v1.users import router as users_router
from app.api.v1.agents import router as agents_router
from app.api.v1.tasks import router as tasks_router
from app.api.v1.workflows import router as workflows_router
from app.api.v1.analytics import router as analytics_router
from app.api.v1.decisions import router as decisions_router
from app.api.v1.notifications import router as notifications_router
from app.api.v1.constitution import router as constitution_router
from app.api.v1.websocket import router as websocket_router
from app.api.v1.memory import router as memory_router

# --------------------------------------------------------------------------- #
# Main v1 router
# --------------------------------------------------------------------------- #
api_v1_router = APIRouter()

# --------------------------------------------------------------------------- #
# Include sub-routers with appropriate prefixes and tags
# --------------------------------------------------------------------------- #
api_v1_router.include_router(
    auth_router,
    prefix="/auth",
    tags=["Authentication"],
)
api_v1_router.include_router(
    users_router,
    prefix="/users",
    tags=["Users"],
)
api_v1_router.include_router(
    agents_router,
    prefix="/agents",
    tags=["Agents"],
)
api_v1_router.include_router(
    tasks_router,
    prefix="/tasks",
    tags=["Tasks"],
)
api_v1_router.include_router(
    workflows_router,
    prefix="/workflows",
    tags=["Workflows"],
)
api_v1_router.include_router(
    analytics_router,
    prefix="/analytics",
    tags=["Analytics"],
)
api_v1_router.include_router(
    decisions_router,
    prefix="/decisions",
    tags=["Decisions"],
)
api_v1_router.include_router(
    notifications_router,
    prefix="/notifications",
    tags=["Notifications"],
)
api_v1_router.include_router(
    constitution_router,
    prefix="/constitution",
    tags=["Constitution"],
)
api_v1_router.include_router(
    websocket_router,
    prefix="/ws",
    tags=["WebSocket"],
)
api_v1_router.include_router(
    memory_router,
    prefix="/memory",
    tags=["Memory"],
)
