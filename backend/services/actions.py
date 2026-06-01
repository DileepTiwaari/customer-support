from datetime import datetime, timedelta, timezone
from typing import Any

from models import Emotion, LanguageCode
from services.tickets import create_ticket


def execute_actions(
    intent: str,
    message: str,
    customer_id: str,
    emotion: Emotion,
    language: LanguageCode,
    confidence: float,
    ticket_threshold_met: bool,
) -> tuple[list[dict[str, Any]], dict[str, Any] | None]:
    actions: list[dict[str, Any]] = []
    escalation = None

    if ticket_threshold_met and intent in {"refund_request", "payment_failure", "human_escalation"}:
        ticket = create_ticket(
            customer_id=customer_id,
            title=_title_for(intent),
            description=message,
            emotion=emotion,
            language=language,
        )
        actions.append({"type": "ticket_created", "label": "Support ticket created", "ticket": ticket.model_dump(mode="json")})

    if intent == "password_reset":
        actions.append({"type": "password_reset", "label": "Secure password reset link sent", "status": "simulated"})

    if intent == "order_tracking":
        actions.append({
            "type": "order_tracking",
            "label": "Order status fetched",
            "eta": (datetime.now(timezone.utc) + timedelta(days=2)).date().isoformat(),
            "status": "In transit",
        })

    if intent == "appointment_booking":
        actions.append({
            "type": "callback_scheduled",
            "label": "Callback scheduled",
            "slot": (datetime.now(timezone.utc) + timedelta(hours=4)).isoformat(),
        })

    if ticket_threshold_met and intent == "refund_request":
        actions.append({"type": "refund_request", "label": "Refund workflow initiated", "status": "pending_verification"})

    if emotion in {"angry", "urgent"} or intent == "human_escalation" or confidence < 0.6:
        escalation = {
            "required": True,
            "reason": "High-risk customer emotion or low AI confidence",
            "queue": "priority-human-support",
            "eta_minutes": 3,
        }
        actions.append({"type": "human_handoff", "label": "Priority human handoff requested", "eta_minutes": 3})

    return actions, escalation


def _title_for(intent: str) -> str:
    return {
        "refund_request": "Refund request",
        "payment_failure": "Payment failure investigation",
        "technical_support": "Technical or product issue",
        "order_tracking": "Order tracking support",
        "password_reset": "Account access support",
        "appointment_booking": "Callback or appointment request",
    }.get(intent, "Customer support request")
