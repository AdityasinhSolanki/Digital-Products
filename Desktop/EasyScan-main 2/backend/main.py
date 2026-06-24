import os
import shutil
import uuid
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes import scan, image_to_pdf, merge_pdf, split_pdf, compress_pdf, ocr

BASE_DIR = Path(__file__).resolve().parent
TEMP_DIR = BASE_DIR / "temp"
TEMP_DIR.mkdir(exist_ok=True)

app = FastAPI(
    title="EasyScan API",
    description="Document scanning and PDF toolkit backend.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def _clean_temp():
    """Clear leftover temp files from a previous run."""
    if TEMP_DIR.exists():
        for child in TEMP_DIR.iterdir():
            try:
                if child.is_file():
                    child.unlink()
                else:
                    shutil.rmtree(child)
            except Exception:
                pass


@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "easyscan"}


app.include_router(scan.router, prefix="/api/tools", tags=["scan"])
app.include_router(image_to_pdf.router, prefix="/api/tools", tags=["image-to-pdf"])
app.include_router(merge_pdf.router, prefix="/api/tools", tags=["merge-pdf"])
app.include_router(split_pdf.router, prefix="/api/tools", tags=["split-pdf"])
app.include_router(compress_pdf.router, prefix="/api/tools", tags=["compress-pdf"])
app.include_router(ocr.router, prefix="/api/tools", tags=["ocr"])


def make_job_dir() -> Path:
    d = TEMP_DIR / uuid.uuid4().hex
    d.mkdir(parents=True, exist_ok=True)
    return d
