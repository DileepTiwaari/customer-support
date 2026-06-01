import re
from typing import Any, Literal

from models import Emotion
from services.support_flow import has_technical_details, is_technical_category, latest_technical_ticket_id

Route = Literal[
    "greeting_response",
    "acknowledgment_response",
    "collecting_tech_details",
    "collecting_billing_details",
    "collecting_refund_details",
    "human_escalation",
    "ticket_ready",
    "technical_ticket_logged",
    "automated_chat",
]

GREETINGS = {
    "hi",
    "hii",
    "hello",
    "hey",
    "hey there",
    "good morning",
    "good afternoon",
    "good evening",
}

ACKNOWLEDGMENTS = {
    "ok",
    "okay",
    "thanks",
    "thank you",
    "bye",
    "goodbye",
    "done",
    "fine",
}


def evaluate_ticket_threshold(
    message: str,
    intent: str,
    emotion: Emotion,
    transcript: list[dict[str, Any]],
) -> dict[str, Any]:
    route, detected_intent, sentiment, threshold, reason = _classify(message, intent, emotion, transcript)
    return {
        "intent": detected_intent,
        "sentiment": sentiment,
        "ticket_threshold_met": threshold,
        "reason": reason,
    }


def routing_route(message: str, intent: str, emotion: Emotion, transcript: list[dict[str, Any]]) -> Route:
    route, *_ = _classify(message, intent, emotion, transcript)
    return route


def _classify(
    message: str,
    intent: str,
    emotion: Emotion,
    transcript: list[dict[str, Any]],
) -> tuple[Route, str, str, bool, str]:
    normalized = _normalize(message)
    sentiment = _sentiment_for(emotion)

    if normalized in GREETINGS:
        return ("greeting_response", intent, sentiment, False, "Greeting or small talk is handled in automated chat.")

    if normalized in ACKNOWLEDGMENTS:
        return ("acknowledgment_response", intent, sentiment, False, "Acknowledgment or closing message does not meet ticket criteria.")

    if intent == "human_escalation":
        return ("human_escalation", intent, sentiment, True, "User explicitly requested human escalation.")

    if intent == "technical_support" or is_technical_category(message) or _awaiting_slot(transcript, "awaiting_technical_details"):
        if latest_technical_ticket_id(transcript) and not is_technical_category(message):
            return ("technical_ticket_logged", "technical_support", sentiment, False, "Technical ticket was already created for this issue; do not create another ticket.")
        if has_technical_details(message):
            return ("ticket_ready", "technical_support", sentiment, True, "Technical issue includes the required problem or error detail.")
        return ("collecting_tech_details", "technical_support", sentiment, False, "Technical/Product issue was selected, but the specific problem or error is missing.")

    if intent == "refund_request":
        if _has_order_id(message) or _has_email(message):
            return ("ticket_ready", intent, sentiment, True, "Refund issue includes a required Order ID or account email.")
        return ("collecting_refund_details", intent, sentiment, False, "Refund request needs an Order ID or account email before ticket creation.")

    if intent == "payment_failure":
        if _has_order_id(message) or _has_email(message) or _has_transaction_reference(message):
            return ("ticket_ready", intent, sentiment, True, "Billing issue includes a required transaction, Order ID, or account email.")
        return ("collecting_billing_details", intent, sentiment, False, "Billing issue needs a transaction reference, Order ID, or account email before ticket creation.")

    return ("automated_chat", intent, sentiment, False, "No ticket threshold was met; continue automated support.")


def slot_prompt(route: str) -> str | None:
    return {
        "collecting_tech_details": "Can you please describe the specific problem or error code you are facing?",
        "collecting_billing_details": "Please share the transaction reference, Order ID, or account email so I can check the billing issue.",
        "collecting_refund_details": "Please share your Order ID or account email so I can help with the refund request.",
    }.get(route)


def _sentiment_for(emotion: Emotion) -> str:
    if emotion in {"angry", "urgent", "frustrated"}:
        return "frustrated"
    if emotion == "happy":
        return "happy"
    return "neutral"


def _normalize(text: str) -> str:
    return " ".join(text.strip().lower().replace("-", " ").split())


def _has_email(text: str) -> bool:
    return bool(re.search(r"\b[\w.+-]+@[\w-]+\.[\w.-]+\b", text))


def _has_order_id(text: str) -> bool:
    return bool(re.search(r"\b(?:order\s*id|order|ord)[\s:#-]*[a-z0-9-]{4,}\b", text, re.IGNORECASE))


def _has_transaction_reference(text: str) -> bool:
    return bool(re.search(r"\b(?:txn|transaction|upi|ref)[\s:#-]*[a-z0-9-]{4,}\b", text, re.IGNORECASE))


def _awaiting_slot(transcript: list[dict[str, Any]], slot_state: str) -> bool:
    for turn in reversed(transcript):
        metadata = turn.get("metadata") or {}
        if metadata.get("slot_state") == slot_state:
            return True
        if turn.get("role") == "assistant":
            return False
    return False
