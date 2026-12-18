from fastapi import APIRouter, HTTPException, Request

from app.schemas.moderation import ModerateRequest, ModerateResponse
from app.services.moderator import ModeratorService

router = APIRouter(tags=["moderation"])


@router.get("/health")
def health(request: Request):
    moderator: ModeratorService | None = getattr(request.app.state, "moderator", None)
    return {
        "status": "ok",
        "model_loaded": bool(moderator and moderator.is_loaded),
    }


@router.post("/api/v1/moderate", response_model=ModerateResponse)
def moderate_text(req: ModerateRequest, request: Request):
    moderator: ModeratorService | None = getattr(request.app.state, "moderator", None)
    if moderator is None or not moderator.is_loaded:
        raise HTTPException(status_code=503, detail="Moderation model chưa sẵn sàng")
    return moderator.moderate(req)