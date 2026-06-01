from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field

LanguageCode = Literal["en", "hi", "te", "ta", "kn", "ml"]
Emotion = Literal["angry", "frustrated", "happy", "neutral", "urgent"]


class LoginRequest(BaseModel):
    email: str
    password: str


class SignupRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str
    password: str = Field(min_length=6, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict[str, Any]


class ConversationRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    session_id: str
    customer_id: str = "guest"
    auto_listen: bool = False
    low_bandwidth: bool = False


class ConversationResponse(BaseModel):
    reply: str
    session_id: str
    language: LanguageCode
    language_label: str
    emotion: Emotion
    confidence: float
    intent: str
    actions: list[dict[str, Any]]
    escalation: dict[str, Any] | None = None
    routing_decision: dict[str, Any]
    memory: list[str]
    summary: dict[str, Any]
    transcript: list[dict[str, Any]]


class Ticket(BaseModel):
    id: str
    customer_id: str
    title: str
    description: str
    priority: Literal["low", "medium", "high", "critical"]
    status: Literal["open", "in_progress", "resolved", "escalated"] = "open"
    emotion: Emotion = "neutral"
    language: LanguageCode = "en"
    created_at: datetime
    updated_at: datetime


class KnowledgeDocument(BaseModel):
    id: str
    filename: str
    kind: str
    size: int
    uploaded_at: datetime
    chunks: int


class VoiceSynthesisRequest(BaseModel):
    text: str = Field(min_length=1, max_length=2000)
    language: LanguageCode = "en"
