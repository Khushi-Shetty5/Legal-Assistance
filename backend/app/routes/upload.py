from __future__ import annotations

import uuid

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.models.schemas import UploadResponse
from app.services.credits import charge, ensure_user
from app.services.ocr import extract_text


router = APIRouter(tags=["upload"])


@router.post("/upload", response_model=UploadResponse)
async def upload(file: UploadFile = File(...), user_id: str = Form("demo")):
    await ensure_user(user_id)
    try:
        await charge(user_id, "upload")
    except ValueError as e:
        raise HTTPException(status_code=402, detail=str(e))

    content = await file.read()
    doc_id = str(uuid.uuid4())
    extracted = await extract_text(filename=file.filename or "document", content=content)
    return UploadResponse(
        doc_id=doc_id,
        filename=file.filename or "document",
        type=extracted.doc_type_guess,
        extracted_text=extracted.text,
        pages=extracted.pages,
    )

