"""PDF processing helpers built on pypdf + reportlab + Pillow."""
from __future__ import annotations

import io
from pathlib import Path
from typing import List

from PIL import Image
from pypdf import PdfReader, PdfWriter
from reportlab.lib.pagesizes import A4, letter
from reportlab.pdfgen import canvas as rl_canvas

PAGE_SIZES = {"A4": A4, "Letter": letter}


def images_to_pdf(
    image_paths: List[Path],
    output: Path,
    page_size: str = "A4",
    orientation: str = "Auto",
) -> Path:
    """Combine one or more images into a single PDF."""
    pagesize = PAGE_SIZES.get(page_size, A4)

    buf = io.BytesIO()
    c = rl_canvas.Canvas(buf, pagesize=pagesize)

    for idx, img_path in enumerate(image_paths):
        img = Image.open(img_path).convert("RGB")
        iw, ih = img.size

        if orientation == "Landscape":
            pw, ph = pagesize[1], pagesize[0]
        elif orientation == "Portrait":
            pw, ph = pagesize
        else:  # Auto — match the image aspect ratio
            if iw > ih:
                pw, ph = pagesize[1], pagesize[0]
            else:
                pw, ph = pagesize

        if page_size == "Fit":
            pw, ph = iw, ih

        # Scale image to fit within the page, preserving aspect ratio.
        scale = min(pw / iw, ph / ih)
        draw_w, draw_h = iw * scale, ih * scale
        x = (pw - draw_w) / 2
        y = (ph - draw_h) / 2

        c.setPageSize((pw, ph))
        c.drawImage(str(img_path), x, y, width=draw_w, height=draw_h)

        if idx < len(image_paths) - 1:
            c.showPage()

    c.save()
    output.write_bytes(buf.getvalue())
    return output


def merge_pdfs(pdf_paths: List[Path], output: Path) -> Path:
    """Merge multiple PDFs into one, preserving order."""
    writer = PdfWriter()
    for p in pdf_paths:
        reader = PdfReader(str(p))
        for page in reader.pages:
            writer.add_page(page)
    with open(output, "wb") as f:
        writer.write(f)
    return output


def split_pdf(
    pdf_path: Path,
    output_dir: Path,
    ranges: str | None = None,
    every: int | None = None,
) -> List[Path]:
    """Split a PDF by explicit ranges or every N pages.

    ``ranges`` is a comma-separated list like "1-3,5,8-10".
    Returns a list of output PDF paths.
    """
    reader = PdfReader(str(pdf_path))
    total = len(reader.pages)
    outputs: List[Path] = []

    if ranges:
        chunks = parse_ranges(ranges, total)
        for i, chunk in enumerate(chunks):
            writer = PdfWriter()
            for pageno in chunk:
                writer.add_page(reader.pages[pageno - 1])
            out = output_dir / f"easyscan-split-{i + 1}.pdf"
            with open(out, "wb") as f:
                writer.write(f)
            outputs.append(out)
    elif every and every > 0:
        for start in range(0, total, every):
            writer = PdfWriter()
            for pageno in range(start, min(start + every, total)):
                writer.add_page(reader.pages[pageno])
            idx = start // every + 1
            out = output_dir / f"easyscan-split-{idx}.pdf"
            with open(out, "wb") as f:
                writer.write(f)
            outputs.append(out)
    else:
        # Fallback: one file per page.
        for i in range(total):
            writer = PdfWriter()
            writer.add_page(reader.pages[i])
            out = output_dir / f"easyscan-page-{i + 1}.pdf"
            with open(out, "wb") as f:
                writer.write(f)
            outputs.append(out)

    return outputs


def parse_ranges(spec: str, total: int) -> List[List[int]]:
    """Parse "1-3,5,8-10" into [[1,2,3],[5],[8,9,10]]."""
    chunks: List[List[int]] = []
    for part in spec.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            lo, hi = part.split("-", 1)
            lo_i, hi_i = int(lo), int(hi)
            hi_i = min(hi_i, total)
            chunks.append(list(range(lo_i, hi_i + 1)))
        else:
            n = int(part)
            if 1 <= n <= total:
                chunks.append([n])
    return chunks


def compress_pdf(pdf_path: Path, output: Path, level: str = "Balanced") -> Path:
    """Compress a PDF by re-encoding embedded images.

    level: "Light" | "Balanced" | "Strong"
    """
    quality_map = {"Light": 85, "Balanced": 60, "Strong": 35}
    quality = quality_map.get(level, 60)
    scale = {"Light": 1.0, "Balanced": 0.75, "Strong": 0.5}.get(level, 0.75)

    reader = PdfReader(str(pdf_path))
    writer = PdfWriter()

    for page in reader.pages:
        writer.add_page(page)

    # Downsample images embedded in each page.
    for page in writer.pages:
        if "/Resources" in page and "/XObject" in page["/Resources"]:
            xobjects = page["/Resources"]["/XObject"].get_object()
            for obj_name in list(xobjects):
                obj = xobjects[obj_name]
                obj = obj.get_object()
                if obj.get("/Subtype") == "/Image":
                    try:
                        data = obj.get_data()
                        width = obj.get("/Width", 1)
                        height = obj.get("/Height", 1)
                        color_space = obj.get("/ColorSpace", "/DeviceRGB")

                        mode = "RGB"
                        if color_space == "/DeviceGray":
                            mode = "L"
                        elif color_space == "/DeviceCMYK":
                            mode = "CMYK"

                        img = Image.frombytes(mode, (width, height), data)

                        if scale < 1.0:
                            new_w = max(1, int(width * scale))
                            new_h = max(1, int(height * scale))
                            img = img.resize((new_w, new_h), Image.LANCZOS)

                        buf = io.BytesIO()
                        img.save(buf, format="JPEG", quality=quality, optimize=True)
                        new_data = buf.getvalue()

                        obj.set_data(new_data)
                        obj.update({"/Filter": "/DCTDecode", "/ColorSpace": "/DeviceRGB"})
                    except Exception:
                        # If we can't re-encode a specific image, leave it as-is.
                        pass

    # Strip metadata to shave a few more bytes.
    if "/Metadata" in reader.trailer.get("/Root", {}):
        try:
            del reader.trailer["/Root"]["/Metadata"]
        except Exception:
            pass

    with open(output, "wb") as f:
        writer.write(f)
    return output
