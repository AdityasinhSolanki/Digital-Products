'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { UploadCloud, X, FileText, ImageIcon, Loader2, CheckCircle2, AlertCircle, Download, ChevronUp, ChevronDown, Archive } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/empty-state';
import { Reveal } from '@/components/motion';
import type { Tool } from '@/lib/tools';

export type ToolStatus = 'idle' | 'processing' | 'success' | 'error';

export interface UploadedFile {
  id: string;
  file: File;
  preview?: string;
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/* ----------------------------- Upload Zone ----------------------------- */

interface UploadZoneProps {
  tool: Tool;
  files: UploadedFile[];
  onFiles: (files: FileList | File[]) => void;
  onClear: () => void;
  onRemove: (id: string) => void;
  onMove?: (id: string, dir: -1 | 1) => void;
  disabled?: boolean;
  hint?: string;
  showOrder?: boolean;
}

export function UploadZone({
  tool,
  files,
  onFiles,
  onClear,
  onRemove,
  onMove,
  disabled,
  hint,
  showOrder,
}: UploadZoneProps) {
  const [dragging, setDragging] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    if (e.dataTransfer.files?.length) onFiles(e.dataTransfer.files);
  };

  return (
    <div className="space-y-4">
      <div
        role="button"
        tabIndex={0}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        aria-label={`Upload files for ${tool.title}`}
        className={cn(
          'relative flex min-h-[220px] flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all duration-300',
          dragging
            ? 'border-primary bg-primary/5 scale-[1.01]'
            : 'border-border/70 bg-background/30 hover:border-border hover:bg-background/50',
          disabled && 'pointer-events-none opacity-60'
        )}
      >
        <motion.div
          animate={{ scale: dragging ? 1.08 : 1, y: dragging ? -2 : 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border/60 bg-card/60 text-primary"
        >
          <UploadCloud className="h-6 w-6" />
        </motion.div>
        <p className="mt-4 text-base font-medium text-foreground">
          {dragging ? 'Drop to upload' : `Drag & drop ${tool.multiple ? 'files' : 'a file'}`}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          or <span className="font-medium text-primary">browse</span> from your device
        </p>
        {(hint || tool.accept) && (
          <p className="mt-3 text-xs text-muted-foreground/80">
            {hint ?? `Accepted: ${formatAccept(tool.accept)}`}
          </p>
        )}

        <input
          ref={inputRef}
          type="file"
          accept={tool.accept}
          capture={tool.capture as unknown as undefined}
          multiple={tool.multiple}
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) onFiles(e.target.files);
            e.currentTarget.value = '';
          }}
        />
      </div>

      <AnimatePresence mode="wait">
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {files.length} file{files.length > 1 ? 's' : ''} ready
              </span>
              <button
                onClick={onClear}
                className="text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                Clear all
              </button>
            </div>
            <div className="space-y-2">
              {files.map((f, i) => (
                <FileRow
                  key={f.id}
                  item={f}
                  index={i}
                  total={files.length}
                  onRemove={() => onRemove(f.id)}
                  onMove={onMove ? (dir) => onMove(f.id, dir) : undefined}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FileRow({
  item,
  index,
  total,
  onRemove,
  onMove,
}: {
  item: UploadedFile;
  index: number;
  total: number;
  onRemove: () => void;
  onMove?: (dir: -1 | 1) => void;
}) {
  const isImage = item.file.type.startsWith('image/');
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 8 }}
      className="group flex items-center gap-3 rounded-xl border border-border/60 bg-card/50 px-3 py-2.5"
    >
      {onMove && (
        <div className="flex flex-col">
          <button
            onClick={() => onMove(-1)}
            disabled={index === 0}
            className="flex h-4 w-4 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30"
            aria-label="Move up"
          >
            <ChevronUp className="h-3 w-3" />
          </button>
          <button
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            className="flex h-4 w-4 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30"
            aria-label="Move down"
          >
            <ChevronDown className="h-3 w-3" />
          </button>
        </div>
      )}
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-background/60">
        {item.preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.preview} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            {isImage ? <ImageIcon className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{item.file.name}</p>
        <p className="text-xs text-muted-foreground">{formatBytes(item.file.size)}</p>
      </div>
      <button
        onClick={onRemove}
        className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-all hover:bg-accent hover:text-foreground group-hover:opacity-100"
        aria-label="Remove file"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </motion.div>
  );
}

function formatAccept(accept: string): string {
  return accept
    .split(',')
    .map((s) => s.trim().replace('image/', '').replace('application/', '').toUpperCase())
    .join(' · ');
}

/* --------------------------- Processing Status -------------------------- */

interface ProcessingStatusProps {
  status: ToolStatus;
  message?: string;
  errorMessage?: string;
}

export function ProcessingStatus({ status, message, errorMessage }: ProcessingStatusProps) {
  if (status === 'idle') return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'rounded-2xl border p-5',
        status === 'processing' && 'border-primary/30 bg-primary/5',
        status === 'success' && 'border-success/30 bg-success/5',
        status === 'error' && 'border-destructive/30 bg-destructive/5'
      )}
    >
      {status === 'processing' && (
        <div className="flex items-start gap-3">
          <Loader2 className="mt-0.5 h-5 w-5 animate-spin text-primary" />
          <p className="text-sm font-medium text-foreground">
            {message ?? 'Processing…'}
          </p>
        </div>
      )}
      {status === 'success' && (
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 text-success" />
          <p className="text-sm font-medium text-foreground">
            {message ?? 'Done. Your file is ready below.'}
          </p>
        </div>
      )}
      {status === 'error' && (
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 text-destructive" />
          <p className="text-sm font-medium text-foreground">
            {errorMessage ?? 'Something went wrong. Please try again.'}
          </p>
        </div>
      )}
    </motion.div>
  );
}

/* --------------------------- Result Download ---------------------------- */

export interface ResultFile {
  name: string;
  size: number;
  url?: string;
  kind?: 'pdf' | 'image' | 'text' | 'zip';
}

interface ResultDownloadProps {
  results: ResultFile[];
  onReset: () => void;
}

export function ResultDownload({ results, onReset }: ResultDownloadProps) {
  return (
    <Reveal direction="up">
      <div className="overflow-hidden rounded-2xl border border-success/30 bg-success/[0.04]">
        <div className="flex items-center justify-between border-b border-success/20 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-success" />
            <span className="text-sm font-semibold text-foreground">Ready to download</span>
          </div>
          <button
            onClick={onReset}
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            Start over
          </button>
        </div>
        <div className="divide-y divide-border/40">
          {results.map((r, i) => (
            <div key={i} className="flex items-center gap-3 px-5 py-3.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border/60 bg-background/50 text-muted-foreground">
                {r.kind === 'image' ? <ImageIcon className="h-4 w-4" /> : r.kind === 'zip' ? <Archive className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{r.name}</p>
                <p className="text-xs text-muted-foreground">{formatBytes(r.size)}</p>
              </div>
              <Button asChild size="sm" className="gap-1.5">
                <a
                  href={r.url ?? '#'}
                  download={r.name}
                  onClick={(e) => !r.url && e.preventDefault()}
                  className={cn(!r.url && 'pointer-events-none opacity-60')}
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
              </Button>
            </div>
          ))}
        </div>
      </div>
    </Reveal>
  );
}

/* ------------------------------ Empty wrap ------------------------------ */

export function ToolEmptyState({ tool }: { tool: Tool }) {
  return (
    <EmptyState
      icon={tool.icon}
      title={`No files yet for ${tool.title}`}
      description="Drag files into the upload zone above, or tap it to browse. Your processed output appears here."
    />
  );
}
