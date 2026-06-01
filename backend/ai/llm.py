import httpx

from config import settings
from models import Emotion, LanguageCode
from services.language import language_label


SYSTEM_PROMPT = """You are a professional customer support assistant.
Always reply in the same language as the user or selected button.
Never create or mention a support ticket unless backend actions already include a ticket.
For Technical/Product Issues, ask for the specific problem or error code before ticket creation.
If backend actions include a technical ticket, use the provided ticket ID and keep the response concise."""


async def generate_reply(
    message: str,
    language: LanguageCode,
    emotion: Emotion,
    intent: str,
    memory: list[str],
    knowledge: list[str],
    actions: list[dict],
) -> str:
    if settings.groq_api_key:
        try:
            return await _groq_reply(message, language, emotion, intent, memory, knowledge, actions)
        except Exception:
            pass
    return _demo_reply(message, language, emotion, intent, memory, knowledge, actions)


async def _groq_reply(
    message: str,
    language: LanguageCode,
    emotion: Emotion,
    intent: str,
    memory: list[str],
    knowledge: list[str],
    actions: list[dict],
) -> str:
    payload = {
        "model": settings.groq_model,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "user",
                "content": (
                    f"Language: {language_label(language)}\n"
                    f"Emotion: {emotion}\nIntent: {intent}\n"
                    f"Memory: {memory}\nKnowledge: {knowledge}\nActions: {actions}\n"
                    f"Customer: {message}"
                ),
            },
        ],
        "temperature": 0.35,
        "max_tokens": 260,
    }
    async with httpx.AsyncClient(timeout=8) as client:
        response = await client.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={"Authorization": f"Bearer {settings.groq_api_key}"},
            json=payload,
        )
        response.raise_for_status()
        data = response.json()
        return data["choices"][0]["message"]["content"].strip()


def _demo_reply(
    message: str,
    language: LanguageCode,
    emotion: Emotion,
    intent: str,
    memory: list[str],
    knowledge: list[str],
    actions: list[dict],
) -> str:
    prefix = {
        "angry": "I'm really sorry for the inconvenience. I will prioritize this immediately.",
        "urgent": "I understand this is urgent. I am moving this to priority handling now.",
        "frustrated": "I can see this has been frustrating. Let me make this simpler and fix the next step.",
        "happy": "I'm glad to hear that. I will keep things moving smoothly.",
        "neutral": "I can help with that.",
    }[emotion]

    action_text = _action_sentence(actions)
    memory_text = " I also considered your previous support context." if memory else ""
    kb_text = " I checked the available company knowledge base." if knowledge else ""
    reply = f"{prefix} {action_text}{memory_text}{kb_text} Your case is being tracked, and I will stay with you until it is resolved."

    if language == "hi":
        return f"मुझे असुविधा के लिए खेद है। {action_text} मैं इसे प्राथमिकता से हल कर रहा हूँ।"
    if language == "te":
        return f"అసౌకర్యానికి క్షమించండి. {action_text} దీన్ని ప్రాధాన్యంగా పరిష్కరిస్తాను."
    if language == "ta":
        return f"சிரமத்திற்கு மன்னிக்கவும். {action_text} இதை முன்னுரிமையுடன் சரி செய்கிறேன்."
    if language == "kn":
        return f"ಅಸೌಕರ್ಯಕ್ಕೆ ಕ್ಷಮಿಸಿ. {action_text} ಇದನ್ನು ಆದ್ಯತೆಯಿಂದ ಪರಿಹರಿಸುತ್ತೇನೆ."
    if language == "ml":
        return f"അസൗകര്യത്തിന് ക്ഷമിക്കണം. {action_text} ഇത് മുൻഗണനയോടെ പരിഹരിക്കുന്നു."
    return reply


def _action_sentence(actions: list[dict]) -> str:
    if not actions:
        return "I have analyzed the issue and prepared the best next step."
    labels = [action.get("label", action.get("type", "Action completed")) for action in actions[:2]]
    return " ".join(f"{label}." for label in labels)
