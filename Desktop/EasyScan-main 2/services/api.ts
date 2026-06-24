/**
 * EasyScan API layer.
 *
 * All tool pages call these helpers instead of fetch() directly so the
 * endpoint URLs, error handling, and response parsing live in one place.
 *
 * The base URL is read from NEXT_PUBLIC_API_URL (the FastAPI backend).
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** A file returned by a tool endpoint, ready for download. */
export interface DownloadResult {
  name: string;
  size: number;
  url: string; // object URL pointing at the response blob
  kind: 'pdf' | 'image' | 'text' | 'zip';
}

/** OCR text result. */
export interface OcrResult {
  text: string;
}

function buildFormData(files: File[], fields: Record<string, string> = {}): FormData {
  const fd = new FormData();
  for (const f of files) {
    fd.append('files', f);
  }
  for (const [k, v] of Object.entries(fields)) {
    fd.append(k, v);
  }
  return fd;
}

async function parseError(res: Response): Promise<string> {
  let detail = `Request failed (${res.status})`;
  try {
    const body = await res.json();
    if (body.detail) {
      detail = typeof body.detail === 'string' ? body.detail : JSON.stringify(body.detail);
    }
  } catch {
    try {
      const text = await res.text();
      if (text) detail = text;
    } catch {
      /* keep default */
    }
  }
  return detail;
}

function filenameFromResponse(res: Response, fallback: string): string {
  const cd = res.headers.get('content-disposition');
  if (cd) {
    const match = cd.match(/filename="?([^"]+)"?/);
    if (match) return match[1];
  }
  return fallback;
}

function kindFromContentType(ct: string): DownloadResult['kind'] {
  if (ct.includes('pdf')) return 'pdf';
  if (ct.includes('zip')) return 'zip';
  if (ct.includes('image')) return 'image';
  if (ct.includes('text')) return 'text';
  return 'pdf';
}

/** POST files to an endpoint and return a downloadable blob result. */
async function postForDownload(
  endpoint: string,
  files: File[],
  fields: Record<string, string> = {},
  fallbackName: string,
): Promise<DownloadResult> {
  const res = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    body: buildFormData(files, fields),
  });

  if (!res.ok) throw new ApiError(await parseError(res), res.status);

  const blob = await res.blob();
  const ct = res.headers.get('content-type') || 'application/octet-stream';
  return {
    name: filenameFromResponse(res, fallbackName),
    size: blob.size,
    url: URL.createObjectURL(blob),
    kind: kindFromContentType(ct),
  };
}

/** POST files to an endpoint and return parsed JSON. */
async function postForJson<T>(
  endpoint: string,
  files: File[],
  fields: Record<string, string> = {},
): Promise<T> {
  const res = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    body: buildFormData(files, fields),
  });

  if (!res.ok) throw new ApiError(await parseError(res), res.status);
  return res.json() as Promise<T>;
}

/* ------------------------------- Endpoints ------------------------------- */

export const api = {
  health: () => fetch(`${API_URL}/api/health`).then((r) => r.json()),

  imageToPdf: (files: File[], page_size = 'A4', orientation = 'Auto') =>
    postForDownload(
      '/api/tools/image-to-pdf',
      files,
      { page_size, orientation },
      'easyscan-converted.pdf',
    ),

  mergePdf: (files: File[]) =>
    postForDownload('/api/tools/merge-pdf', files, {}, 'easyscan-merged.pdf'),

  splitPdf: (file: File[], mode: string, ranges: string, every: number) =>
    postForDownload(
      '/api/tools/split-pdf',
      file,
      { mode, ranges, every: String(every) },
      'easyscan-split.pdf',
    ),

  compressPdf: (file: File[], level: string) =>
    postForDownload(
      '/api/tools/compress-pdf',
      file,
      { level },
      'easyscan-compressed.pdf',
    ),

  ocr: (files: File[], language = 'auto', output: 'Text' | 'JSON' = 'JSON') =>
    postForJson<OcrResult>('/api/tools/ocr-text-extraction', files, {
      language,
      output,
    }),

  ocrDownload: (files: File[], language = 'auto') =>
    postForDownload(
      '/api/tools/ocr-text-extraction',
      files,
      { language, output: 'Text' },
      'easyscan-ocr.txt',
    ),

  scan: (
    files: File[],
    mode: string,
    contrast: number,
    sharpness: number,
    output: 'image' | 'pdf' = 'image',
  ) =>
    postForDownload(
      '/api/tools/document-scanner',
      files,
      {
        mode,
        contrast: String(contrast),
        sharpness: String(sharpness),
        output,
      },
      output === 'pdf' ? 'easyscan-scan.pdf' : 'easyscan-scan.png',
    ),
};

export { API_URL };
