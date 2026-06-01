from fastapi import APIRouter, HTTPException, status

from auth.security import authenticate_user, create_access_token
from models import LoginRequest, SignupRequest, TokenResponse
from services.users import create_user

router = APIRouter()


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest):
    user = authenticate_user(payload.email, payload.password)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    token = create_access_token(user["id"], {"role": user["role"], "email": user["email"]})
    return TokenResponse(access_token=token, user=user)


@router.post("/signup", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def signup(payload: SignupRequest):
    try:
        user = create_user(payload.name, payload.email, payload.password)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc)) from exc
    token = create_access_token(user["id"], {"role": user["role"], "email": user["email"]})
    return TokenResponse(access_token=token, user=user)
