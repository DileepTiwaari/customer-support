from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from analytics.store import store as analytics_store
from config import settings
from middleware.rate_limit import RateLimitMiddleware
from routes import analytics, auth, conversation, knowledge, tickets, voice

app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="Emotion-aware multilingual AI customer support voice bot API",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(RateLimitMiddleware)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(conversation.router, prefix="/api/conversation", tags=["conversation"])
app.include_router(voice.router, prefix="/api/voice", tags=["voice"])
app.include_router(tickets.router, prefix="/api/tickets", tags=["tickets"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["analytics"])
app.include_router(knowledge.router, prefix="/api/knowledge", tags=["knowledge"])


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "service": settings.app_name,
        "storage": {
            "backend": analytics_store.storage_backend(),
            "mongodb_database": settings.mongodb_database if analytics_store.storage_backend() == "mongodb" else None,
            "fallback_path": str(settings.data_path) if analytics_store.storage_backend() == "json" else None,
        },
    }
