# EasyScan FastAPI Backend

## Setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### System dependency

OCR uses **Tesseract OCR**. Install it separately:

- **macOS**: `brew install tesseract`
- **Ubuntu/Debian**: `sudo apt-get install tesseract-ocr`
- **Windows**: download from https://github.com/UB-Mannheim/tesseract/wiki

For languages beyond English, install the matching tesseract language pack
(e.g. `tesseract-ocr-spa` on Debian).

## Run

```bash
uvicorn main:app --reload --port 8000
```

The API is served at `http://localhost:8000`. Health check: `GET /api/health`.

## Endpoints

| Method | Path                          | Purpose                                  |
|--------|-------------------------------|------------------------------------------|
| POST   | `/api/tools/image-to-pdf`     | Convert images → PDF                     |
| POST   | `/api/tools/merge-pdf`        | Merge multiple PDFs                      |
| POST   | `/api/tools/split-pdf`        | Split PDF by range or every N pages      |
| POST   | `/api/tools/compress-pdf`     | Compress PDF                             |
| POST   | `/api/tools/ocr-text-extraction` | Extract text via OCR                 |
| POST   | `/api/tools/document-scanner` | Edge-detect, deskew, enhance scan        |

All endpoints accept `multipart/form-data` and return a downloadable file
(or JSON with extracted text for OCR).
