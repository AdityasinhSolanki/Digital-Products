"""Compress PDF route."""
from __future__ import annotations

from fastapi import APIRouter, File, UploadFile, HTTPException, Form
from fastapi.responses import FileResponse

from services.pdf_service import compress_pdf
from . import make_job_dir, save_uploads, cleanup

router = APIRouter()


@router.post("/compress-pdf")
async def compress_pdf_route(
    file: UploadFile = File(...),
    level: str = Form("Balanced"),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file uploaded.")

    job = make_job_dir()
    try:
        paths = save_uploads([file], job)
        pdf_path = paths[0]
        if pdf_path.suffix.lower() != ".pdf":
            raise HTTPException(status_code=415, detail="PDF files only.")

        if level not in ("Light", "Balanced", "Strong"):
            level = "Balanced"

        output = job / "easyscan-compressed.pdf"
        compress_pdf(pdf_path, output, level=level)

        return FileResponse(
            path=str(output),
            media_type="application/pdf",
            filename="easyscan-compressed.pdf",
        )
    finally:
        cleanup([p for p in job.iterdir() if p.name != "easyscan-compressed.pdf"])
