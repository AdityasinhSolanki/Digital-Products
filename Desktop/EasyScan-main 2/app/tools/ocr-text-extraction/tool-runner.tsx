'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Copy, Download, Loader2, ScanText, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  UploadZone,
  ProcessingStatus,
  ToolEmptyState,
  formatBytes,
  type ResultFile,
} from '@/components/tool-parts';
import { ToolPanel, ToolRunBar } from '@/components/tool-page-layout';
import { useToolProcessor } from '@/hooks/use-tool-processor';
import { api } from '@/services/api';
import { tools } from '@/lib/tools';
import { ChoiceList, OptionRow } from '@/components/tool-options';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

const tool = tools.find((t) => t.slug === 'ocr-text-extraction')!;

const languages = [
  { value: 'auto', label: 'Auto-detect' },
  { value: 'eng', label: 'English' },
  { value: 'spa', label: 'Spanish' },
  { value: 'fra', label: 'French' },
  { value: 'deu', label: 'German' },
  { value: 'hin', label: 'Hindi' },
  { value: 'chi_sim', label: 'Chinese (Simplified)' },
  { value: 'ara', label: 'Arabic' },
];

export function OcrRunner() {
  const { toast } = useToast();
  const [language, setLanguage] = React.useState('auto');
  const [extractedText, setExtractedText] = React.useState('');
  const [downloadUrl, setDownloadUrl] = React.useState('');

  const processor = useToolProcessor({
    tool,
    process: async (files: File[]): Promise<ResultFile[]> => {
      try {
        const result = await api.ocr(files, language, 'JSON');
        setExtractedText(result.text);

        // Build a downloadable TXT blob client-side from the extracted text.
        const blob = new Blob([result.text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        setDownloadUrl(url);

        return [
          {
            name: 'easyscan-ocr.txt',
            size: blob.size,
            url,
            kind: 'text' as const,
          },
        ];
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'OCR failed.';
        toast({ title: 'OCR failed', description: msg, variant: 'destructive' });
        throw err;
      }
    },
  });

  const hasFiles = processor.files.length > 0;
  const isBusy = processor.status === 'processing';

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(extractedText);
      toast({ title: 'Copied to clipboard' });
    } catch {
      toast({ title: 'Copy failed', variant: 'destructive' });
    }
  };

  React.useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  return (
    <>
      <ToolPanel
        title="1 · Upload"
        action={hasFiles ? <span className="text-xs text-muted-foreground">{processor.files.length} selected</span> : undefined}
      >
        <UploadZone
          tool={tool}
          files={processor.files}
          onFiles={processor.addFiles}
          onClear={processor.clear}
          onRemove={processor.removeFile}
          disabled={isBusy}
        />
        {hasFiles && (
          <div className="mt-5 border-t border-border/60 pt-5">
            <OptionRow label="Language" description="Pick the dominant language for best accuracy.">
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((l) => (
                    <SelectItem key={l.value} value={l.value}>
                      {l.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </OptionRow>
          </div>
        )}
        {hasFiles && (
          <ToolRunBar
            disabled={isBusy}
            loading={isBusy}
            onRun={() => processor.run()}
            label="Extract Text"
            hint="OCR runs on the server via Tesseract"
          />
        )}
      </ToolPanel>

      <ToolPanel title="2 · Extracted Text">
        <AnimatePresence mode="wait">
          {processor.status === 'idle' && !hasFiles && (
            <ToolEmptyState key="empty" tool={tool} />
          )}
          {processor.status === 'idle' && hasFiles && (
            <div key="ready" className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-background/30 px-6 py-10 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/60 bg-card/60 text-primary">
                <ScanText className="h-5 w-5" />
              </span>
              <p className="mt-4 text-sm font-medium text-foreground">
                {processor.files.length} file{processor.files.length > 1 ? 's' : ''} ready · {formatBytes(processor.files.reduce((s, f) => s + f.file.size, 0))}
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Run OCR to extract editable text.
              </p>
            </div>
          )}
          {processor.status === 'processing' && (
            <ProcessingStatus key="status" status="processing" message="Extracting text…" />
          )}
          {processor.status === 'error' && (
            <ProcessingStatus key="error" status="error" errorMessage={processor.error ?? undefined} />
          )}
          {processor.status === 'success' && extractedText && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex h-full flex-col"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  <span className="text-sm font-medium text-foreground">Text extracted</span>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="gap-1.5" onClick={copyText}>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </Button>
                  <Button asChild size="sm" className="gap-1.5">
                    <a href={downloadUrl} download="easyscan-ocr.txt">
                      <Download className="h-3.5 w-3.5" />
                      TXT
                    </a>
                  </Button>
                </div>
              </div>
              <textarea
                readOnly
                value={extractedText}
                className="min-h-[240px] flex-1 resize-none rounded-xl border border-border/60 bg-background/40 p-4 font-mono text-sm leading-relaxed text-foreground focus:outline-none"
                placeholder="Extracted text will appear here…"
              />
              <button
                onClick={processor.reset}
                className="mt-3 text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                Start over
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </ToolPanel>
    </>
  );
}
