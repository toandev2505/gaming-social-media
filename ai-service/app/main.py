from contextlib import asynccontextmanager
from fastapi import FastAPI

from app.api.v1.moderate import router as moderate_router
from app.core.config import settings
from app.services.moderator import ModeratorService


@asynccontextmanager
async def lifespan(app: FastAPI):
    moderator = ModeratorService(
        model_path=settings.model_path,
        block_threshold=settings.block_threshold,
    )
    moderator.load()
    app.state.moderator = moderator
    yield
    app.state.moderator = None


app = FastAPI(title=settings.app_name, lifespan=lifespan)
app.include_router(moderate_router)