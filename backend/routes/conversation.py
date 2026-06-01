from fastapi import APIRouter, Depends

from ai.orchestrator import handle_conversation
from auth.security import current_user
from models import ConversationRequest, ConversationResponse

router = APIRouter()


@router.post("/message", response_model=ConversationResponse)
async def message(payload: ConversationRequest, _user=Depends(current_user)):
    return await handle_conversation(payload)
