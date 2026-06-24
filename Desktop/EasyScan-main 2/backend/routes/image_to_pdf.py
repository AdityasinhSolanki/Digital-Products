"""Image to PDF route."""
from __future__ import annotations

from pathlib import Path

from fastapi import APIRouter, File, UploadFile, HTTPException
from fastapi.responses import FileResponse

from services.pdf_service import images_to_pdf
from . import make_job_dir, save_uploads, cleanup

router = APIRouter()

ALLOWED_IMAGE = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tiff", ".heic"}


@router.post("/image-to-pdf")
async def image_to_pdf(
    files: list[UploadFile] = File(...),
    page_size: str = "A4",
    orientation: str = "Auto",
):
    if not files:
        raise HTTPException(status_code=400, detail="No files uploaded.")

    job = make_job_dir()
    try:
        paths = save_uploads(files, job)
        if not paths:
            raise HTTPException(status_code=400, detail="No valid files received.")

        for p in paths:
            if p.suffix.lower() not in ALLOWED_IMAGE:
                raise HTTPException(
                    status_code=415,
                    detail=f"Unsupported file type: {p.suffix}. Images only.",
                )

        output = job / "easyscan-converted.pdf"
        images_to_pdf(paths, output, page_size=page_size, orientation=orientation)

        return FileResponse(
            path=str(output),
            media_type="application/pdf",
            filename="easyscan-converted.pdf",
        )
    finally:
        cleanup([p for p in job.iterdir() if p.suffix.lower() in ALLOWED_IMAGE])
