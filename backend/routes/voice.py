import base64

from fastapi import APIRouter, Depends

from auth.security import current_user
from models import VoiceSynthesisRequest

router = APIRouter()


@router.post("/transcribe")
async def transcribe(_user=Depends(current_user)):
    return {
        "text": "Demo transcription ready. Browser live captions are used in the frontend when available.",
        "provider": "browser_or_whisper",
    }


@router.post("/synthesize")
async def synthesize(payload: VoiceSynthesisRequest, _user=Depends(current_user)):
    silent_wav = (
        "UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA="
    )
    return {
        "audio_base64": silent_wav,
        "mime_type": "audio/wav",
        "provider": "browser_tts",
        "text": payload.text,
        "language": payload.language,
    }
