"""OCR text extraction route."""
from __future__ import annotations

import io
from fastapi import APIRouter, File, UploadFile, HTTPException, Form
from fastapi.responses import StreamingResponse, JSONResponse

from services.ocr_service import extract_text
from . import make_job_dir, save_uploads, cleanup

router = APIRouter()

ALLOWED = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tiff"}


@router.post("/ocr-text-extraction")
async def ocr_route(
    files: list[UploadFile] = File(...),
    language: str = Form("auto"),
    output: str = Form("Text"),
):
    if not files:
        raise HTTPException(status_code=400, detail="No files uploaded.")

    job = make_job_dir()
    try:
        paths = save_uploads(files, job)
        if not paths:
            raise HTTPException(status_code=400, detail="No valid files received.")

        for p in paths:
            if p.suffix.lower() not in ALLOWED:
                raise HTTPException(
                    status_code=415,
                    detail=f"Unsupported file: {p.name}. Images only.",
                )

        text = extract_text(paths, language=language)
        if not text.strip():
            text = "(No text detected in the provided image.)"

        if output == "Text":
            # Return plain text as a downloadable .txt file.
            buf = io.BytesIO(text.encode("utf-8"))
            return StreamingResponse(
                buf,
                media_type="text/plain",
                headers={
                    "Content-Disposition": "attachment; filename=easyscan-ocr.txt"
                },
            )

        # Default: return JSON with the extracted text for in-page display.
        return JSONResponse({"text": text})
    finally:
        cleanup([p for p in job.iterdir()])
