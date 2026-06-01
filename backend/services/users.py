from datetime import datetime, timezone
from typing import Any
from uuid import uuid4

from passlib.context import CryptContext

from config import settings
from utils.storage import JsonStore

password_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")
store = JsonStore(settings.data_path / "users.json", [])

DEMO_EMAIL = "admin@voicebot.ai"
DEMO_PASSWORD = "admin123"


def ensure_demo_user() -> None:
    if get_user_by_email(DEMO_EMAIL):
        return
    create_user(
        name="Support Ops Admin",
        email=DEMO_EMAIL,
        password=DEMO_PASSWORD,
        role="admin",
    )


def create_user(name: str, email: str, password: str, role: str = "agent") -> dict[str, Any]:
    normalized_email = email.strip().lower()
    if get_user_by_email(normalized_email):
        raise ValueError("Email already registered")

    now = datetime.now(timezone.utc).isoformat()
    user = {
        "id": f"user-{uuid4().hex[:12]}",
        "name": name.strip(),
        "email": normalized_email,
        "role": role,
        "password_hash": password_context.hash(password),
        "created_at": now,
        "updated_at": now,
    }
    users = store.read()
    users.append(user)
    store.write(users)
    return public_user(user)


def authenticate_user(email: str, password: str) -> dict[str, Any] | None:
    ensure_demo_user()
    user = get_user_by_email(email)
    if not user or not password_context.verify(password, user["password_hash"]):
        return None
    return public_user(user)


def get_user_by_id(user_id: str) -> dict[str, Any] | None:
    ensure_demo_user()
    for user in store.read():
        if user.get("id") == user_id:
            return public_user(user)
    return None


def get_user_by_email(email: str) -> dict[str, Any] | None:
    normalized_email = email.strip().lower()
    for user in store.read():
        if user.get("email") == normalized_email:
            return user
    return None


def public_user(user: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "role": user["role"],
    }
