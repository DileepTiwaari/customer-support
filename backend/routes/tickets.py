from fastapi import APIRouter, Depends, HTTPException

from auth.security import current_user
from services.tickets import list_tickets, update_ticket_status

router = APIRouter()


@router.get("")
async def tickets(_user=Depends(current_user)):
    return {"tickets": list_tickets()}


@router.patch("/{ticket_id}")
async def update_ticket(ticket_id: str, status: str, _user=Depends(current_user)):
    ticket = update_ticket_status(ticket_id, status)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return {"ticket": ticket}
