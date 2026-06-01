from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from auth.security import current_user
from services.rag import list_documents, save_document

router = APIRouter()


@router.get("")
async def documents(_user=Depends(current_user)):
    return {"documents": list_documents()}


@router.post("/upload")
async def upload_document(file: UploadFile = File(...), _user=Depends(current_user)):
    try:
        doc = await save_document(file)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"document": doc}
