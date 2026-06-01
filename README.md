# Emotion-Aware Multi-Language AI Customer Support Voice Bot

An enterprise-style AI customer support platform with multilingual voice conversations, emotion-aware responses, ticket automation, memory, RAG over support documents, human escalation, and live analytics.

## Highlights

- Real-time voice support console with push-to-talk, auto-listen mode, live captions, interruption controls, and transcript export.
- Multilingual support for English, Hindi, Telugu, Tamil, Kannada, and Malayalam with same-language replies.
- Emotion detection for angry, frustrated, happy, neutral, and urgent conversations.
- AI action automation for tickets, refunds, password resets, order tracking, appointments, OTP/email simulation, escalation, and callbacks.
- Memory engine using MongoDB when configured, with local JSON fallback.
- Knowledge base upload flow for PDFs, FAQs, and support documents.
- JWT authentication, rate limiting, input/file validation, and production-minded API layout.
- Admin analytics dashboard with emotion mix, language usage, escalations, resolution stats, common issues, and peak hours.

## Architecture

```text
frontend/ React + Tailwind + Framer Motion + Axios
backend/  FastAPI + Groq-compatible AI service + speech/RAG/action services
uploads/  Secure uploaded knowledge documents
chromadb/ Optional persistent vector memory
MongoDB  Optional primary app-state store when MONGODB_URI is reachable
docs/     Architecture and deployment notes
```

The backend runs without paid API keys by using deterministic demo fallbacks, so judges can test the full workflow immediately. Add real keys in `.env` to enable production providers.

## Quick Start

### Backend

```bash
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
python -m uvicorn main:app --reload --port 8000
```

Optional production RAG/database providers:

```bash
pip install -r requirements-ai.txt
```

### Frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open `http://localhost:5173`.

Authentication:

- Create a new account from the Sign Up tab on the login screen.
- The seeded admin account still works for demos:
  - Email: `admin@voicebot.ai`
  - Password: `admin123`

## API Setup

Backend environment variables live in `backend/.env`:

```env
JWT_SECRET=change-this-before-production
GROQ_API_KEY=
GROQ_MODEL=llama-3.3-70b-versatile
MONGODB_URI=
MONGODB_DATABASE=auralis_support
CHROMA_PATH=../chromadb
```

## Data Storage

When `MONGODB_URI` is configured and reachable, app state is stored in MongoDB:

- Database: `MONGODB_DATABASE` or `auralis_support`
- Collection: `app_state`
- Documents: `users`, `tickets`, `memory`, `knowledge`, and `analytics`

If MongoDB is not reachable, the backend falls back to local JSON files in `backend/data/`.

Frontend environment variables live in `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000
```

## Demo Flow

1. Log in with the demo admin account.
2. Open the voice console and press the microphone button.
3. Say or type a customer issue in any supported language.
4. Watch live transcript, detected emotion, AI actions, ticket creation, escalation logic, and call summary update.
5. Visit Analytics to view live operational metrics.
6. Upload a FAQ or policy document in Knowledge Base and ask a related question.

## Deployment

### Frontend on Vercel

- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Env: `VITE_API_URL=https://your-backend.onrender.com`

### Backend on Render or Railway

- Root directory: `backend`
- Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Add production environment variables.
- Use MongoDB Atlas and persistent Chroma volume for production memory.

## Screenshots

Run the app locally and capture:

- Voice console
- Analytics dashboard
- Ticket queue
- Knowledge base upload
- Mobile layout

## Production Notes

- Use a strong `JWT_SECRET` before deployment.
- Use HTTPS for microphone permissions and secure cookies.
- Add Redis-backed distributed rate limiting for multi-instance deployment.
- Use managed object storage for uploaded documents.
- Browser TTS is used by default; no ElevenLabs key is required.
