# Architecture

## Runtime Flow

1. The customer speaks through the React voice console.
2. Browser speech recognition creates live captions when available.
3. The frontend sends text/audio metadata to FastAPI.
4. The backend detects language, emotion, intent, confidence, and required action.
5. The AI service uses Groq when configured, otherwise a deterministic demo model.
6. Memory service stores session facts and retrieves relevant context.
7. RAG service searches uploaded support documents.
8. Action service creates tickets, refunds, callbacks, escalations, or simulated account actions.
9. Analytics service records each event for the admin dashboard.
10. The frontend speaks the reply with browser TTS or backend TTS fallback.

## Key Modules

- `ai/orchestrator.py`: central conversation brain.
- `services/emotion.py`: tone and urgency detection.
- `services/language.py`: language detection and labels.
- `services/actions.py`: support workflow automation.
- `services/memory.py`: session memory and optional vector hooks.
- `services/rag.py`: document upload and semantic-search placeholder.
- `analytics/store.py`: demo analytics backed by JSON on disk.
- `auth/security.py`: JWT creation and verification.

## Provider Strategy

The app is demo-ready without keys. Each external provider is wrapped behind a service class so teams can swap:

- Groq for LLM
- Whisper for speech-to-text
- ElevenLabs or gTTS for text-to-speech
- MongoDB for persistent app data
- ChromaDB for vector memory and RAG

## Security

- JWT protected APIs
- Input length checks
- Upload extension and size validation
- Per-IP rate limiting middleware
- CORS configured through environment variables
- Sensitive values kept in `.env`
