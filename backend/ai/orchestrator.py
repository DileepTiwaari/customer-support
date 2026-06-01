from analytics.store import record_event
from ai.llm import generate_reply
from models import ConversationRequest, ConversationResponse
from services.actions import execute_actions
from services.emotion import detect_emotion
from services.intent import detect_intent
from services.language import detect_language, language_label
from services.memory import add_turn, get_context, get_transcript
from services.rag import search_knowledge
from services.support_flow import (
    create_technical_ticket_action,
    is_topic_shift_to_technical,
    latest_technical_ticket_id,
    should_handle_technical_flow,
    technical_details_prompt,
    technical_followup_reply,
    technical_ticket_reply,
)
from services.triage import evaluate_ticket_threshold, routing_route, slot_prompt


async def handle_conversation(payload: ConversationRequest) -> ConversationResponse:
    language = detect_language(payload.message)
    emotion, emotion_confidence = detect_emotion(payload.message)
    intent, intent_confidence = detect_intent(payload.message)
    confidence = round((emotion_confidence + intent_confidence) / 2, 2)
    transcript_before_turn = get_transcript(payload.session_id)
    routing_decision = evaluate_ticket_threshold(payload.message, intent, emotion, transcript_before_turn)
    route = routing_route(payload.message, intent, emotion, transcript_before_turn)
    memory_context = get_context(payload.session_id)
    knowledge = search_knowledge(payload.message)

    add_turn(
        payload.session_id,
        payload.customer_id,
        "customer",
        payload.message,
        {"language": language, "emotion": emotion, "intent": routing_decision["intent"], "routing_decision": routing_decision},
    )

    if should_handle_technical_flow(intent, payload.message, transcript_before_turn):
        actions = []
        escalation = None

        if routing_decision["ticket_threshold_met"]:
            action = create_technical_ticket_action(
                customer_id=payload.customer_id,
                message=payload.message,
                emotion=emotion,
                language=language,
            )
            actions.append(action)
            reply = technical_ticket_reply(action["ticket"]["id"])
            slot_state = "technical_ticket_created"
        elif route == "technical_ticket_logged":
            ticket_id = latest_technical_ticket_id(transcript_before_turn)
            reply = technical_followup_reply(ticket_id) if ticket_id else technical_details_prompt(False)
            slot_state = "technical_ticket_logged"
        else:
            topic_shift = is_topic_shift_to_technical(transcript_before_turn)
            reply = technical_details_prompt(topic_shift) if topic_shift else slot_prompt(route) or technical_details_prompt(False)
            slot_state = "awaiting_technical_details"

        add_turn(
            payload.session_id,
            payload.customer_id,
            "assistant",
            reply,
            {
                "language": language,
                "emotion": emotion,
                "intent": "technical_support",
                "actions": actions,
                "slot_state": slot_state,
                "routing_decision": routing_decision,
            },
        )

        summary = {
            "issue": _issue_summary("technical_support"),
            "sentiment": emotion,
            "routing_decision": routing_decision,
            "resolution_steps": [action["label"] for action in actions] or ["Requested technical issue details"],
            "follow_up": "Technical team review queued" if actions else "Waiting for customer details",
        }

        record_event({
            "session_id": payload.session_id,
            "customer_id": payload.customer_id,
            "language": language,
            "emotion": emotion,
            "intent": "technical_support",
            "confidence": confidence,
            "escalated": False,
            "low_bandwidth": payload.low_bandwidth,
        })

        return ConversationResponse(
            reply=reply,
            session_id=payload.session_id,
            language=language,
            language_label=language_label(language),
            emotion=emotion,
            confidence=confidence,
            intent="technical_support",
            actions=actions,
            escalation=escalation,
            routing_decision=routing_decision,
            memory=memory_context,
            summary=summary,
            transcript=get_transcript(payload.session_id),
        )

    prompt = slot_prompt(route)
    if prompt:
        add_turn(
            payload.session_id,
            payload.customer_id,
            "assistant",
            prompt,
            {
                "language": language,
                "emotion": emotion,
                "intent": routing_decision["intent"],
                "actions": [],
                "slot_state": route,
                "routing_decision": routing_decision,
            },
        )

        summary = {
            "issue": _issue_summary(routing_decision["intent"]),
            "sentiment": emotion,
            "routing_decision": routing_decision,
            "resolution_steps": ["Requested required ticket details"],
            "follow_up": "Waiting for customer details",
        }

        record_event({
            "session_id": payload.session_id,
            "customer_id": payload.customer_id,
            "language": language,
            "emotion": emotion,
            "intent": routing_decision["intent"],
            "confidence": confidence,
            "escalated": False,
            "low_bandwidth": payload.low_bandwidth,
        })

        return ConversationResponse(
            reply=prompt,
            session_id=payload.session_id,
            language=language,
            language_label=language_label(language),
            emotion=emotion,
            confidence=confidence,
            intent=routing_decision["intent"],
            actions=[],
            escalation=None,
            routing_decision=routing_decision,
            memory=memory_context,
            summary=summary,
            transcript=get_transcript(payload.session_id),
        )

    actions, escalation = execute_actions(
        intent=intent,
        message=payload.message,
        customer_id=payload.customer_id,
        emotion=emotion,
        language=language,
        confidence=confidence,
        ticket_threshold_met=routing_decision["ticket_threshold_met"],
    )

    reply = await generate_reply(payload.message, language, emotion, intent, memory_context, knowledge, actions)
    add_turn(
        payload.session_id,
        payload.customer_id,
        "assistant",
        reply,
        {"language": language, "emotion": emotion, "intent": intent, "actions": actions, "routing_decision": routing_decision},
    )

    summary = {
        "issue": _issue_summary(intent),
        "sentiment": emotion,
        "routing_decision": routing_decision,
        "resolution_steps": [action["label"] for action in actions] or ["AI response provided"],
        "follow_up": "Human agent follow-up recommended" if escalation else "No immediate follow-up required",
    }

    record_event({
        "session_id": payload.session_id,
        "customer_id": payload.customer_id,
        "language": language,
        "emotion": emotion,
        "intent": intent,
        "confidence": confidence,
        "escalated": bool(escalation),
        "low_bandwidth": payload.low_bandwidth,
    })

    return ConversationResponse(
        reply=reply,
        session_id=payload.session_id,
        language=language,
        language_label=language_label(language),
        emotion=emotion,
        confidence=confidence,
        intent=intent,
        actions=actions,
        escalation=escalation,
        routing_decision=routing_decision,
        memory=memory_context,
        summary=summary,
        transcript=get_transcript(payload.session_id),
    )


def _issue_summary(intent: str) -> str:
    return {
        "refund_request": "Customer requested refund support.",
        "password_reset": "Customer needs account access help.",
        "order_tracking": "Customer asked for order tracking.",
        "appointment_booking": "Customer requested scheduling support.",
        "payment_failure": "Customer reported a payment failure.",
        "technical_support": "Customer reported a technical or product issue.",
        "human_escalation": "Customer requested human support.",
    }.get(intent, "Customer requested general support.")
