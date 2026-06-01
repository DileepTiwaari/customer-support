import re
from typing import Any
from uuid import uuid4

from models import Emotion, LanguageCode
from services.tickets import create_ticket

TECHNICAL_CATEGORY_PATTERNS = {
    "technical / product issues",
    "technical/product issues",
    "technical product issues",
    "technical / product issue",
    "technical/product issue",
    "technical product issue",
}

DETAIL_HINTS = {
    "error",
    "code",
    "bug",
    "crash",
    "crashing",
    "broken",
    "not working",
    "cannot",
    "can't",
    "unable",
    "website",
    "frozen",
    "freeze",
}


def is_technical_category(text: str) -> bool:
    normalized = _normalize(text)
    return normalized in TECHNICAL_CATEGORY_PATTERNS or normalized.startswith("i am getting technical")


def should_handle_technical_flow(intent: str, text: str, transcript: list[dict[str, Any]]) -> bool:
    return intent == "technical_support" or is_technical_category(text) or awaiting_technical_details(transcript)


def awaiting_technical_details(transcript: list[dict[str, Any]]) -> bool:
    for turn in reversed(transcript):
        metadata = turn.get("metadata") or {}
        if metadata.get("slot_state") == "awaiting_technical_details":
            return True
        if turn.get("role") == "assistant":
            return False
    return False


def latest_technical_ticket_id(transcript: list[dict[str, Any]]) -> str | None:
    for turn in reversed(transcript):
        metadata = turn.get("metadata") or {}
        if metadata.get("intent") != "technical_support":
            continue
        for action in metadata.get("actions") or []:
            ticket_id = (action.get("ticket") or {}).get("id")
            if action.get("type") == "ticket_created" and ticket_id:
                return ticket_id
    return None


def has_technical_details(text: str) -> bool:
    normalized = _normalize(text)
    if not normalized or is_technical_category(text):
        return False
    if len(normalized.split()) >= 6:
        return True
    if re.search(r"\b([a-z]*\d+[a-z\d]*|[45]\d{2})\b", normalized):
        return True
    return any(hint in normalized for hint in DETAIL_HINTS)


def is_topic_shift_to_technical(transcript: list[dict[str, Any]]) -> bool:
    for turn in reversed(transcript):
        if turn.get("role") != "customer":
            continue
        previous_intent = (turn.get("metadata") or {}).get("intent")
        return previous_intent not in {None, "technical_support", "general_support"}
    return False


def create_technical_ticket_action(
    customer_id: str,
    message: str,
    emotion: Emotion,
    language: LanguageCode,
) -> dict[str, Any]:
    ticket_id = uuid4().hex[:8].upper()
    ticket = create_ticket(
        customer_id=customer_id,
        title="Technical or product issue",
        description=message,
        emotion=emotion,
        language=language,
        force_priority="high" if emotion in {"angry", "urgent", "frustrated"} else "medium",
        ticket_id=ticket_id,
    )
    return {
        "type": "ticket_created",
        "label": "Support ticket created",
        "ticket": ticket.model_dump(mode="json"),
    }


def technical_details_prompt(topic_shift: bool) -> str:
    if topic_shift:
        return (
            "I see you'd like to switch over to a Technical/Product issue. "
            "Let's look into that for you. Can you please describe the specific problem or error you are facing?"
        )
    return "Can you please describe the specific problem or error code you are facing?"


def technical_ticket_reply(ticket_id: str) -> str:
    return (
        f"Thank you for the details. I have successfully logged your issue and created support ticket "
        f"[{ticket_id}]. Our technical team will review it."
    )


def technical_followup_reply(ticket_id: str) -> str:
    return f"Your technical issue is already logged under support ticket [{ticket_id}]. Our technical team will review it."


def _normalize(text: str) -> str:
    return " ".join(text.strip().lower().replace("-", " ").split())
