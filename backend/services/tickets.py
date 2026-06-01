from datetime import datetime, timezone
from uuid import uuid4

from config import settings
from models import Emotion, LanguageCode, Ticket
from services.emotion import priority_for_emotion
from utils.storage import JsonStore

store = JsonStore(settings.data_path / "tickets.json", [])


def create_ticket(
    customer_id: str,
    title: str,
    description: str,
    emotion: Emotion,
    language: LanguageCode,
    force_priority: str | None = None,
    ticket_id: str | None = None,
) -> Ticket:
    now = datetime.now(timezone.utc)
    ticket = Ticket(
        id=ticket_id or f"TCK-{uuid4().hex[:8].upper()}",
        customer_id=customer_id,
        title=title[:90],
        description=description,
        priority=force_priority or priority_for_emotion(emotion),
        status="escalated" if emotion in {"angry", "urgent"} else "open",
        emotion=emotion,
        language=language,
        created_at=now,
        updated_at=now,
    )
    tickets = store.read()
    tickets.insert(0, ticket.model_dump(mode="json"))
    store.write(tickets)
    return ticket


def list_tickets() -> list[dict]:
    return store.read()


def update_ticket_status(ticket_id: str, status: str) -> dict | None:
    tickets = store.read()
    for ticket in tickets:
        if ticket["id"] == ticket_id:
            ticket["status"] = status
            ticket["updated_at"] = datetime.now(timezone.utc).isoformat()
            store.write(tickets)
            return ticket
    return None
