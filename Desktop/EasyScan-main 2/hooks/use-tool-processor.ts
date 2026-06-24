'use client';

import * as React from 'react';
import {
  type ResultFile,
  type ToolStatus,
  type UploadedFile,
} from '@/components/tool-parts';
import type { Tool } from '@/lib/tools';

export interface ToolProcessor {
  status: ToolStatus;
  results: ResultFile[];
  error: string | null;
  files: UploadedFile[];
  addFiles: (incoming: FileList | File[]) => void;
  removeFile: (id: string) => void;
  moveFile: (id: string, dir: -1 | 1) => void;
  clear: () => void;
  run: () => Promise<ResultFile[] | null>;
  reset: () => void;
}

let counter = 0;
function uid() {
  counter += 1;
  return `f-${Date.now()}-${counter}`;
}

export interface UseToolProcessorOptions {
  tool: Tool;
  /** Real processor: receives the raw File[] + options, returns downloadable results. */
  process: (files: File[]) => Promise<ResultFile[]>;
}

export function useToolProcessor({ tool, process }: UseToolProcessorOptions): ToolProcessor {
  const [files, setFiles] = React.useState<UploadedFile[]>([]);
  const [status, setStatus] = React.useState<ToolStatus>('idle');
  const [results, setResults] = React.useState<ResultFile[]>([]);
  const [error, setError] = React.useState<string | null>(null);

  const addFiles = React.useCallback(
    (incoming: FileList | File[]) => {
      const arr = Array.from(incoming);
      const accepted = arr.filter((f) => {
        if (tool.accept === '*' || !tool.accept) return true;
        return tool.accept.split(',').some((t) => {
          const trimmed = t.trim();
          if (trimmed.endsWith('/*')) return f.type.startsWith(trimmed.slice(0, -1));
          return f.type === trimmed;
        });
      });

      const mapped: UploadedFile[] = accepted.map((file) => ({
        id: uid(),
        file,
        preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      }));

      setFiles((prev) => {
        if (!tool.multiple) {
          prev.forEach((f) => f.preview && URL.revokeObjectURL(f.preview));
          return mapped;
        }
        return [...prev, ...mapped];
      });
      setStatus('idle');
      setResults([]);
      setError(null);
    },
    [tool.accept, tool.multiple]
  );

  const removeFile = React.useCallback((id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.preview) URL.revokeObjectURL(target.preview);
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  const moveFile = React.useCallback((id: string, dir: -1 | 1) => {
    setFiles((prev) => {
      const idx = prev.findIndex((f) => f.id === id);
      if (idx === -1) return prev;
      const next = idx + dir;
      if (next < 0 || next >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[next]] = [copy[next], copy[idx]];
      return copy;
    });
  }, []);

  const clear = React.useCallback(() => {
    setFiles((prev) => {
      prev.forEach((f) => f.preview && URL.revokeObjectURL(f.preview));
      return [];
    });
    setStatus('idle');
    setResults([]);
    setError(null);
  }, []);

  const run = React.useCallback(async (): Promise<ResultFile[] | null> => {
    if (files.length === 0) return null;
    setStatus('processing');
    setError(null);
    setResults([]);

    try {
      const rawFiles = files.map((f) => f.file);
      const out = await process(rawFiles);
      setResults(out);
      setStatus('success');
      return out;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unexpected error during processing.';
      setError(msg);
      setStatus('error');
      return null;
    }
  }, [files, process]);

  const reset = React.useCallback(() => {
    setFiles((prev) => {
      prev.forEach((f) => f.preview && URL.revokeObjectURL(f.preview));
      return [];
    });
    setStatus('idle');
    setResults([]);
    setError(null);
  }, []);

  React.useEffect(() => {
    return () => {
      setFiles((prev) => {
        prev.forEach((f) => f.preview && URL.revokeObjectURL(f.preview));
        return [];
      });
    };
  }, []);

  return {
    status,
    results,
    error,
    files,
    addFiles,
    removeFile,
    moveFile,
    clear,
    run,
    reset,
  };
}
