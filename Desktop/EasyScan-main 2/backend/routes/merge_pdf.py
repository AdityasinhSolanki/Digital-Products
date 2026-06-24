"""Merge PDF route."""
from __future__ import annotations

from fastapi import APIRouter, File, UploadFile, HTTPException
from fastapi.responses import FileResponse

from services.pdf_service import merge_pdfs
from . import make_job_dir, save_uploads, cleanup

router = APIRouter()


@router.post("/merge-pdf")
async def merge_pdf(files: list[UploadFile] = File(...)):
    if not files or len(files) < 2:
        raise HTTPException(
            status_code=400,
            detail="Upload at least two PDFs to merge.",
        )

    job = make_job_dir()
    try:
        paths = save_uploads(files, job)
        for p in paths:
            if p.suffix.lower() != ".pdf":
                raise HTTPException(
                    status_code=415,
                    detail=f"Unsupported file: {p.name}. PDFs only.",
                )

        output = job / "easyscan-merged.pdf"
        merge_pdfs(paths, output)

        return FileResponse(
            path=str(output),
            media_type="application/pdf",
            filename="easyscan-merged.pdf",
        )
    finally:
        cleanup([p for p in job.iterdir() if p.suffix.lower() == ".pdf" and p.name != "easyscan-merged.pdf"])
