from models import Emotion

ANGRY = {"angry", "worst", "useless", "fraud", "cheated", "complaint", "ridiculous", "terrible"}
FRUSTRATED = {"again", "still", "not working", "failed", "delay", "problem", "issue", "stuck"}
HAPPY = {"thanks", "thank you", "great", "good", "awesome", "resolved", "happy"}
URGENT = {"urgent", "immediately", "emergency", "asap", "now", "critical", "jaldi"}


def detect_emotion(text: str) -> tuple[Emotion, float]:
    lowered = text.lower()
    if any(word in lowered for word in URGENT):
        return "urgent", 0.91
    if any(word in lowered for word in ANGRY) or text.count("!") >= 2:
        return "angry", 0.93
    if any(word in lowered for word in FRUSTRATED):
        return "frustrated", 0.82
    if any(word in lowered for word in HAPPY):
        return "happy", 0.88
    return "neutral", 0.72


def priority_for_emotion(emotion: Emotion) -> str:
    return {
        "angry": "critical",
        "urgent": "critical",
        "frustrated": "high",
        "neutral": "medium",
        "happy": "low",
    }[emotion]
