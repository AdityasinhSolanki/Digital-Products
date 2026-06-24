"""Document scanner route."""
from __future__ import annotations

import io
import zipfile
from pathlib import Path

from fastapi import APIRouter, File, UploadFile, HTTPException, Form
from fastapi.responses import FileResponse, StreamingResponse

from services.scanner_service import process_scan, process_scan_to_pdf
from . import make_job_dir, save_uploads, cleanup

router = APIRouter()

ALLOWED_IMAGE = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tiff"}


@router.post("/document-scanner")
async def scan_route(
    files: list[UploadFile] = File(...),
    mode: str = Form("Color"),
    contrast: int = Form(50),
    sharpness: int = Form(40),
    output: str = Form("image"),
):
    if not files:
        raise HTTPException(status_code=400, detail="No files uploaded.")

    if mode not in ("Color", "B/W", "Grayscale", "Enhanced"):
        mode = "Color"

    job = make_job_dir()
    try:
        paths = save_uploads(files, job)
        if not paths:
            raise HTTPException(status_code=400, detail="No valid files received.")

        for p in paths:
            if p.suffix.lower() not in ALLOWED_IMAGE:
                raise HTTPException(
                    status_code=415,
                    detail=f"Unsupported file: {p.name}. Images only.",
                )

        processed: list[Path] = []
        for p in paths:
            processed.append(
                process_scan(p, job, mode=mode, contrast=contrast, sharpness=sharpness)
            )

        # PDF output requested.
        if output == "pdf":
            pdf_path = job / "easyscan-scan.pdf"
            process_scan_to_pdf(processed, pdf_path, mode=mode, contrast=contrast, sharpness=sharpness)
            return FileResponse(
                path=str(pdf_path),
                media_type="application/pdf",
                filename="easyscan-scan.pdf",
            )

        # Single image → return directly.
        if len(processed) == 1:
            return FileResponse(
                path=str(processed[0]),
                media_type="image/png",
                filename="easyscan-scan.png",
            )

        # Multiple images → zip.
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
            for p in processed:
                zf.write(p, arcname=p.name)
        buf.seek(0)
        return StreamingResponse(
            buf,
            media_type="application/zip",
            headers={"Content-Disposition": "attachment; filename=easyscan-scans.zip"},
        )
    finally:
        cleanup([p for p in job.iterdir() if p.suffix.lower() in ALLOWED_IMAGE])
