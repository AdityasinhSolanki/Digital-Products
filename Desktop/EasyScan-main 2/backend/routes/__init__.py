"""Shared helpers for route modules."""
from __future__ import annotations

import shutil
import uuid
from pathlib import Path
from typing import List

from fastapi import UploadFile

TEMP_ROOT = Path(__file__).resolve().parent.parent / "temp"
TEMP_ROOT.mkdir(exist_ok=True)


def make_job_dir() -> Path:
    d = TEMP_ROOT / uuid.uuid4().hex
    d.mkdir(parents=True, exist_ok=True)
    return d


def save_uploads(files: List[UploadFile], dest_dir: Path) -> List[Path]:
    """Persist uploaded files to ``dest_dir`` and return their paths."""
    paths: List[Path] = []
    for f in files:
        if not f.filename:
            continue
        safe = Path(f.filename).name
        dest = dest_dir / f"{uuid.uuid4().hex[:8]}_{safe}"
        with open(dest, "wb") as out:
            shutil.copyfileobj(f.file, out)
        paths.append(dest)
    return paths


def cleanup(paths: List[Path]) -> None:
    for p in paths:
        try:
            if p.is_file():
                p.unlink()
        except Exception:
            pass
