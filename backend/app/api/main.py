from fastapi import APIRouter

from app.api.routes import candidate, items, login, private, users, utils,resume, hr, interviews
from app.core.config import settings

api_router = APIRouter()
api_router.include_router(login.router)
api_router.include_router(users.router)
api_router.include_router(utils.router)
api_router.include_router(items.router)
api_router.include_router(candidate.router)
api_router.include_router(hr.router)
api_router.include_router(resume.router)
api_router.include_router(interviews.router)

if settings.ENVIRONMENT == "local":
    api_router.include_router(private.router)
