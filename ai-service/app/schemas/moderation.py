from typing import Literal
from pydantic import BaseModel, Field

SourceType = Literal["POST", "VIDEO_TITLE", "COMMENT"]
ModerationAction = Literal["ALLOW", "REVIEW", "BLOCK"]


class ModerateRequest(BaseModel):
    source_type: SourceType
    text: str = Field(..., min_length=1, max_length=5000)


class ModerateResponse(BaseModel):
    source_type: SourceType
    label: str
    confidence: float
    action: ModerationAction