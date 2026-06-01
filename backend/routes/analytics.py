from fastapi import APIRouter, Depends

from analytics.store import dashboard
from auth.security import current_user

router = APIRouter()


@router.get("/dashboard")
async def get_dashboard(_user=Depends(current_user)):
    return dashboard()
