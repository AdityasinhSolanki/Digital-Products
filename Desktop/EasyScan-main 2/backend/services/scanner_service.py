"""Document scanner service: edge detection, perspective correction, enhancement."""
from __future__ import annotations

import io
from pathlib import Path
from typing import List

import cv2
import numpy as np
from PIL import Image, ImageEnhance, ImageOps

from .pdf_service import images_to_pdf


def process_scan(
    image_path: Path,
    output_dir: Path,
    mode: str = "Color",
    contrast: int = 50,
    sharpness: int = 40,
) -> Path:
    """Run the full scan pipeline on a single image.

    Steps: edge detect → perspective correct → crop → enhance → color mode.
    Returns the path to the processed image (PNG).
    """
    img = cv2.imread(str(image_path))
    if img is None:
        raise ValueError("Could not read image. It may be corrupt or unsupported.")

    # 1. Edge detection + contour finding
    warped = perspective_correct(img)

    # 2. Convert to PIL for enhancement
    pil = cv2_to_pil(warped)

    # 3. Enhancement
    pil = enhance(pil, contrast=contrast, sharpness=sharpness)

    # 4. Color mode
    pil = apply_mode(pil, mode)

    out = output_dir / f"{image_path.stem}-scan.png"
    pil.save(out, "PNG")
    return out


def process_scan_to_pdf(
    image_paths: List[Path],
    output: Path,
    mode: str = "Color",
    contrast: int = 50,
    sharpness: int = 40,
) -> Path:
    """Process multiple scan images and bundle them into a single PDF."""
    processed: List[Path] = []
    for p in image_paths:
        processed.append(process_scan(p, output.parent, mode, contrast, sharpness))
    return images_to_pdf(processed, output, page_size="Fit", orientation="Auto")


def perspective_correct(img: np.ndarray) -> np.ndarray:
    """Detect the largest quadrilateral contour and warp it to a rectangle."""
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    gray = cv2.GaussianBlur(gray, (5, 5), 0)
    edged = cv2.Canny(gray, 75, 200)

    contours, _ = cv2.findContours(
        edged, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE
    )
    contours = sorted(contours, key=cv2.contourArea, reverse=True)[:5]

    quad = None
    for c in contours:
        peri = cv2.arcLength(c, True)
        approx = cv2.approxPolyDP(c, 0.02 * peri, True)
        if len(approx) == 4 and cv2.contourArea(approx) > 1000:
            quad = approx
            break

    if quad is None:
        # No document edge found — return the original image.
        return img

    pts = quad.reshape(4, 2).astype(np.float32)
    warped = four_point_warp(img, pts)
    return warped


def four_point_warp(image: np.ndarray, pts: np.ndarray) -> np.ndarray:
    """Warp a quadrilateral region to a top-down rectangle."""
    rect = order_points(pts)
    (tl, tr, br, bl) = rect

    width_top = np.linalg.norm(tr - tl)
    width_bottom = np.linalg.norm(br - bl)
    max_w = int(max(width_top, width_bottom))

    height_left = np.linalg.norm(bl - tl)
    height_right = np.linalg.norm(br - tr)
    max_h = int(max(height_left, height_right))

    dst = np.array(
        [
            [0, 0],
            [max_w - 1, 0],
            [max_w - 1, max_h - 1],
            [0, max_h - 1],
        ],
        dtype="float32",
    )

    matrix = cv2.getPerspectiveTransform(rect, dst)
    warped = cv2.warpPerspective(image, matrix, (max_w, max_h))
    return warped


def order_points(pts: np.ndarray) -> np.ndarray:
    """Order points: top-left, top-right, bottom-right, bottom-left."""
    rect = np.zeros((4, 2), dtype="float32")
    s = pts.sum(axis=1)
    rect[0] = pts[np.argmin(s)]
    rect[2] = pts[np.argmax(s)]

    diff = np.diff(pts, axis=1)
    rect[1] = pts[np.argmin(diff)]
    rect[3] = pts[np.argmax(diff)]
    return rect


def enhance(pil: Image.Image, contrast: int = 50, sharpness: int = 40) -> Image.Image:
    """Apply contrast and sharpness enhancement. Values are 0-100."""
    contrast_factor = 0.5 + (contrast / 100) * 1.5  # 0.5 → 2.0
    sharp_factor = 0.5 + (sharpness / 100) * 2.0   # 0.5 → 2.5

    pil = ImageEnhance.Contrast(pil).enhance(contrast_factor)
    pil = ImageEnhance.Sharpness(pil).enhance(sharp_factor)
    pil = ImageEnhance.Brightness(pil).enhance(1.05)
    return pil


def apply_mode(pil: Image.Image, mode: str) -> Image.Image:
    """Apply the requested color mode."""
    if mode == "B/W":
        gray = ImageOps.grayscale(pil)
        return gray.point(lambda x: 0 if x < 128 else 255, "L")
    if mode == "Grayscale":
        return ImageOps.grayscale(pil)
    if mode == "Enhanced":
        gray = ImageOps.grayscale(pil)
        return ImageOps.autocontrast(gray, cutoff=2)
    # Color (default)
    return pil.convert("RGB")


def cv2_to_pil(img: np.ndarray) -> Image.Image:
    return Image.fromarray(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
