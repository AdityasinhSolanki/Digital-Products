"""OCR service using pytesseract."""
from __future__ import annotations

import io
from pathlib import Path
from typing import List

from PIL import Image
import pytesseract

# Map frontend language codes to tesseract language packs.
LANG_MAP = {
    "auto": "eng",
    "eng": "eng",
    "spa": "spa",
    "fra": "fra",
    "deu": "deu",
    "hin": "hin",
    "chi_sim": "chi_sim",
    "ara": "ara",
}


def extract_text(
    image_paths: List[Path],
    language: str = "auto",
) -> str:
    """Run OCR on one or more images and return concatenated text."""
    lang = LANG_MAP.get(language, "eng")
    parts: List[str] = []

    for p in image_paths:
        img = Image.open(p)
        if img.mode != "RGB":
            img = img.convert("RGB")
        text = pytesseract.image_to_string(img, lang=lang)
        parts.append(text.strip())

    return "\n\n---\n\n".join(parts).strip()
