import {
  FileImage,
  Combine,
  Scissors,
  Minimize2,
  ScanText,
  ScanLine,
  type LucideIcon,
} from 'lucide-react';

export type ToolSlug =
  | 'document-scanner'
  | 'image-to-pdf'
  | 'merge-pdf'
  | 'split-pdf'
  | 'compress-pdf'
  | 'ocr-text-extraction';

export interface Tool {
  slug: ToolSlug;
  title: string;
  shortTitle: string;
  description: string;
  longDescription: string;
  icon: LucideIcon;
  category: 'Convert' | 'Organize' | 'Optimize' | 'Capture';
  endpoint: string;
  accept: string;
  multiple: boolean;
  capture?: string;
  features: string[];
}

export const tools: Tool[] = [
  {
    slug: 'document-scanner',
    title: 'Scan Document',
    shortTitle: 'Scanner',
    description: 'Auto-detect edges, deskew, and enhance scans from your camera.',
    longDescription:
      'Point your camera or upload a photo — EasyScan detects paper edges, corrects perspective, boosts contrast, and exports a crisp scan as an image or PDF.',
    icon: ScanLine,
    category: 'Capture',
    endpoint: '/api/tools/document-scanner',
    accept: 'image/*',
    multiple: true,
    capture: 'environment',
    features: ['Edge detection', 'Perspective fix', 'B/W & color modes', 'Image + PDF output'],
  },
  {
    slug: 'image-to-pdf',
    title: 'Image to PDF',
    shortTitle: 'Image → PDF',
    description: 'Convert JPG, PNG, and HEIC images into a clean PDF.',
    longDescription:
      'Drag in one or more images and EasyScan assembles them into an optimized PDF with adjustable page size and orientation. Great for receipts, notes, and whiteboards.',
    icon: FileImage,
    category: 'Convert',
    endpoint: '/api/tools/image-to-pdf',
    accept: 'image/*',
    multiple: true,
    features: ['Batch import', 'Page size control', 'Auto orientation', 'Instant download'],
  },
  {
    slug: 'merge-pdf',
    title: 'Merge PDF',
    shortTitle: 'Merge PDF',
    description: 'Combine multiple PDFs into a single, ordered document.',
    longDescription:
      'Drop in several PDF files and EasyScan merges them in the order shown into a single, lightweight PDF ready to share.',
    icon: Combine,
    category: 'Organize',
    endpoint: '/api/tools/merge-pdf',
    accept: 'application/pdf',
    multiple: true,
    features: ['Ordered merge', 'Unlimited pages', 'Instant download'],
  },
  {
    slug: 'split-pdf',
    title: 'Split PDF',
    shortTitle: 'Split PDF',
    description: 'Extract pages or split a PDF into smaller files by range.',
    longDescription:
      'Pick a page range or split every N pages to break a large PDF into manageable chunks. Perfect for sharing excerpts without exposing the full document.',
    icon: Scissors,
    category: 'Organize',
    endpoint: '/api/tools/split-pdf',
    accept: 'application/pdf',
    multiple: false,
    features: ['Page ranges', 'Even split mode', 'Per-page export', 'Zip download'],
  },
  {
    slug: 'compress-pdf',
    title: 'Compress PDF',
    shortTitle: 'Compress PDF',
    description: 'Reduce file size while keeping quality you control.',
    longDescription:
      'Choose a compression level and EasyScan downsamples images and strips redundant streams to shrink PDFs — ideal for email attachments and uploads.',
    icon: Minimize2,
    category: 'Optimize',
    endpoint: '/api/tools/compress-pdf',
    accept: 'application/pdf',
    multiple: false,
    features: ['Three quality levels', 'Image downsampling', 'Email-ready output'],
  },
  {
    slug: 'ocr-text-extraction',
    title: 'OCR Text Extraction',
    shortTitle: 'OCR Text',
    description: 'Pull editable, searchable text out of scans and images.',
    longDescription:
      'Upload a scan or photo and EasyScan runs OCR to return clean, copyable text. Supports multiple languages and exports as plain text.',
    icon: ScanText,
    category: 'Capture',
    endpoint: '/api/tools/ocr-text-extraction',
    accept: 'image/*',
    multiple: true,
    features: ['60+ languages', 'Plain text export', 'Copy to clipboard', 'Download TXT'],
  },
];

export function getTool(slug: string): Tool | undefined {
  return tools.find((t) => t.slug === slug);
}

export const navLinks = [
  { label: 'Tools', href: '/tools' },
] as const;

export const footerSections = [
  {
    title: 'Tools',
    links: [
      { label: 'Scan Document', href: '/tools/document-scanner' },
      { label: 'Image to PDF', href: '/tools/image-to-pdf' },
      { label: 'Merge PDF', href: '/tools/merge-pdf' },
      { label: 'Split PDF', href: '/tools/split-pdf' },
      { label: 'Compress PDF', href: '/tools/compress-pdf' },
      { label: 'OCR Text Extraction', href: '/tools/ocr-text-extraction' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
    ],
  },
] as const;
