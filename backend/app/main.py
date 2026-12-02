"""App factory. Run: uv run uvicorn app.main:app --reload"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.routes import router
from app.seed import reset


@asynccontextmanager
async def lifespan(app: FastAPI):
    if settings.reseed_on_start:
        reset()
    else:
        Base.metadata.create_all(engine)
    yield


def create_app(seed_on_start: bool = True) -> FastAPI:
    app = FastAPI(title=settings.app_name, lifespan=lifespan if seed_on_start else None)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins,
        allow_methods=["GET", "POST", "PUT"],
        allow_headers=["Content-Type", "X-Clinician-Id"],
    )
    app.include_router(router)
    return app


app = create_app()
