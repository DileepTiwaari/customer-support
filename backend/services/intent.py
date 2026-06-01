INTENT_KEYWORDS = {
    "refund_request": {"refund", "return", "money back", "chargeback"},
    "password_reset": {"password", "login", "reset", "account locked"},
    "order_tracking": {"order", "delivery", "shipment", "shipping", "tracking", "where is"},
    "appointment_booking": {"appointment", "schedule", "booking", "callback"},
    "payment_failure": {"payment", "paid", "transaction", "upi", "card", "failed"},
    "technical_support": {"technical", "product issue", "product issues", "error", "bug", "crash", "not working"},
    "human_escalation": {"agent", "human", "manager", "supervisor"},
}


def detect_intent(text: str) -> tuple[str, float]:
    lowered = text.lower()
    for intent, keywords in INTENT_KEYWORDS.items():
        if any(keyword in lowered for keyword in keywords):
            return intent, 0.86
    return "general_support", 0.68
