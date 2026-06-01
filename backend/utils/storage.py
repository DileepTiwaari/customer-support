import json
from pathlib import Path
from typing import Any

_MONGO_CHECKED = False
_MONGO_APP_COLLECTION = None


class JsonStore:
    def __init__(self, path: Path, default: Any):
        self.path = path
        self.default = default
        self.collection_name = path.stem
        self.mongo_collection = self._mongo_collection()
        if self.mongo_collection is not None:
            self._ensure_mongo_default()
            return
        self.path.parent.mkdir(parents=True, exist_ok=True)
        if not self.path.exists():
            self.write(default)

    def read(self) -> Any:
        if self.mongo_collection is not None:
            document = self.mongo_collection.find_one({"_id": self.collection_name})
            return document.get("data", self.default) if document else self.default
        try:
            return json.loads(self.path.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, FileNotFoundError):
            return self.default

    def write(self, data: Any) -> None:
        if self.mongo_collection is not None:
            self.mongo_collection.update_one(
                {"_id": self.collection_name},
                {"$set": {"data": data}},
                upsert=True,
            )
            return
        self.path.write_text(json.dumps(data, indent=2, default=str), encoding="utf-8")

    def storage_backend(self) -> str:
        return "mongodb" if self.mongo_collection is not None else "json"

    def _mongo_collection(self):
        global _MONGO_APP_COLLECTION, _MONGO_CHECKED
        if _MONGO_CHECKED:
            return _MONGO_APP_COLLECTION
        try:
            from config import settings
        except Exception:
            _MONGO_CHECKED = True
            return None
        if not settings.mongodb_uri:
            _MONGO_CHECKED = True
            return None
        try:
            from pymongo import MongoClient
        except ImportError:
            _MONGO_CHECKED = True
            return None
        client = None
        try:
            client = MongoClient(
                settings.mongodb_uri,
                connectTimeoutMS=1000,
                serverSelectionTimeoutMS=1000,
                socketTimeoutMS=1000,
            )
            client.admin.command("ping")
            _MONGO_APP_COLLECTION = client[settings.mongodb_database]["app_state"]
            return _MONGO_APP_COLLECTION
        except Exception:
            if client is not None:
                try:
                    client.close()
                except Exception:
                    pass
            return None
        finally:
            _MONGO_CHECKED = True

    def _ensure_mongo_default(self) -> None:
        if self.mongo_collection.find_one({"_id": self.collection_name}) is None:
            self.mongo_collection.insert_one({"_id": self.collection_name, "data": self.default})
