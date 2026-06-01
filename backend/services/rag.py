from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

import aiofiles
from fastapi import UploadFile

from config import settings
from models import KnowledgeDocument
from utils.storage import JsonStore

ALLOWED_EXTENSIONS = {".pdf", ".txt", ".md", ".csv"}
MAX_UPLOAD_SIZE = 8 * 1024 * 1024

store = JsonStore(settings.data_path / "knowledge.json", [])


async def save_document(file: UploadFile) -> KnowledgeDocument:
    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise ValueError("Only PDF, TXT, MD, and CSV files are allowed")

    content = await file.read()
    if len(content) > MAX_UPLOAD_SIZE:
        raise ValueError("File must be under 8 MB")

    safe_name = f"{uuid4().hex}{suffix}"
    target = settings.upload_path / safe_name
    async with aiofiles.open(target, "wb") as handle:
        await handle.write(content)

    doc = KnowledgeDocument(
        id=safe_name,
        filename=file.filename or safe_name,
        kind=suffix.replace(".", ""),
        size=len(content),
        uploaded_at=datetime.now(timezone.utc),
        chunks=max(1, len(content) // 1200),
    )
    docs = store.read()
    docs.insert(0, doc.model_dump(mode="json"))
    store.write(docs)
    return doc


def list_documents() -> list[dict]:
    return store.read()


def search_knowledge(query: str) -> list[str]:
    docs = store.read()
    if not docs:
        return []
    lowered = query.lower()
    matches = [doc for doc in docs if any(token in doc["filename"].lower() for token in lowered.split())]
    source_docs = matches or docs[:2]
    return [f"Relevant company document available: {doc['filename']}" for doc in source_docs[:3]]
