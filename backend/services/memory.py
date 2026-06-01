from datetime import datetime, timezone

from config import settings
from utils.storage import JsonStore

store = JsonStore(settings.data_path / "memory.json", {})


def add_turn(session_id: str, customer_id: str, role: str, content: str, metadata: dict | None = None) -> None:
    memory = store.read()
    session = memory.setdefault(session_id, {"customer_id": customer_id, "turns": [], "facts": []})
    session["turns"].append({
        "role": role,
        "content": content,
        "metadata": metadata or {},
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })
    session["turns"] = session["turns"][-24:]
    _learn_facts(session, content)
    store.write(memory)


def get_context(session_id: str) -> list[str]:
    session = store.read().get(session_id, {})
    facts = session.get("facts", [])[-5:]
    recent = [f'{turn["role"]}: {turn["content"]}' for turn in session.get("turns", [])[-6:]]
    return facts + recent


def get_transcript(session_id: str) -> list[dict]:
    return store.read().get(session_id, {}).get("turns", [])


def _learn_facts(session: dict, content: str) -> None:
    lowered = content.lower()
    facts = session.setdefault("facts", [])
    if "payment" in lowered and "payment issue mentioned previously" not in facts:
        facts.append("Customer has discussed a payment issue.")
    if "refund" in lowered and "refund concern mentioned previously" not in facts:
        facts.append("Customer has discussed a refund concern.")
    if "order" in lowered and "order concern mentioned previously" not in facts:
        facts.append("Customer has discussed an order concern.")
