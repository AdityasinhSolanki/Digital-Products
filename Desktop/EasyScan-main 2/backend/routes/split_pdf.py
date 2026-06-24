"""Split PDF route."""
from __future__ import annotations

import io
import zipfile
from pathlib import Path

from fastapi import APIRouter, File, UploadFile, HTTPException, Form
from fastapi.responses import StreamingResponse, FileResponse

from services.pdf_service import split_pdf
from . import make_job_dir, save_uploads, cleanup

router = APIRouter()


@router.post("/split-pdf")
async def split_pdf_route(
    file: UploadFile = File(...),
    mode: str = Form("Range"),
    ranges: str = Form(""),
    every: int = Form(0),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file uploaded.")

    job = make_job_dir()
    try:
        paths = save_uploads([file], job)
        pdf_path = paths[0]
        if pdf_path.suffix.lower() != ".pdf":
            raise HTTPException(status_code=415, detail="PDF files only.")

        kwargs = {}
        if mode == "Range":
            if not ranges.strip():
                raise HTTPException(
                    status_code=400,
                    detail="Provide a page range, e.g. 1-3,5,8-10.",
                )
            kwargs["ranges"] = ranges.strip()
        elif mode == "Every":
            if not every or every < 1:
                raise HTTPException(
                    status_code=400,
                    detail="Provide the number of pages per split file.",
                )
            kwargs["every"] = every

        outputs = split_pdf(pdf_path, job, **kwargs)
        if not outputs:
            raise HTTPException(status_code=400, detail="No pages matched the given range.")

        # Single output → return the PDF directly.
        if len(outputs) == 1:
            return FileResponse(
                path=str(outputs[0]),
                media_type="application/pdf",
                filename=outputs[0].name,
            )

        # Multiple outputs → zip them.
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
            for p in outputs:
                zf.write(p, arcname=p.name)
        buf.seek(0)

        return StreamingResponse(
            buf,
            media_type="application/zip",
            headers={"Content-Disposition": "attachment; filename=easyscan-split.zip"},
        )
    finally:
        cleanup([p for p in job.iterdir()])
