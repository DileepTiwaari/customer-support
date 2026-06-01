from models import LanguageCode

LANGUAGE_LABELS: dict[LanguageCode, str] = {
    "en": "English",
    "hi": "Hindi",
    "te": "Telugu",
    "ta": "Tamil",
    "kn": "Kannada",
    "ml": "Malayalam",
}

SCRIPT_RANGES = {
    "hi": ("\u0900", "\u097F"),
    "te": ("\u0C00", "\u0C7F"),
    "ta": ("\u0B80", "\u0BFF"),
    "kn": ("\u0C80", "\u0CFF"),
    "ml": ("\u0D00", "\u0D7F"),
}

KEYWORDS: dict[LanguageCode, set[str]] = {
    "hi": {"namaste", "paisa", "bhugtan", "madad", "jaldi"},
    "te": {"namaskaram", "dabbu", "sahayam"},
    "ta": {"vanakkam", "panam", "udhavi"},
    "kn": {"namaskara", "hana", "sahaya"},
    "ml": {"namaskaram", "panam", "sahayam"},
    "en": set(),
}


def detect_language(text: str) -> LanguageCode:
    for code, (start, end) in SCRIPT_RANGES.items():
        if any(start <= char <= end for char in text):
            return code  # type: ignore[return-value]

    lowered = text.lower()
    scores = {code: sum(1 for word in words if word in lowered) for code, words in KEYWORDS.items()}
    best = max(scores, key=scores.get)
    return best if scores[best] > 0 else "en"  # type: ignore[return-value]


def language_label(code: LanguageCode) -> str:
    return LANGUAGE_LABELS.get(code, "English")
