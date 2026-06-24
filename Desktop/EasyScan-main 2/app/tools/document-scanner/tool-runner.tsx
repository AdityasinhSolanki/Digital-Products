'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Download,
  Loader2,
  ScanLine,
  CheckCircle2,
  AlertCircle,
  FileText,
  ImageIcon,
} from 'lucide-react';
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
import { ChoiceList, OptionRow, LabeledSlider } from '@/components/tool-options';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

const tool = tools.find((t) => t.slug === 'document-scanner')!;

type Mode = 'Color' | 'B/W' | 'Grayscale' | 'Enhanced';
type Output = 'image' | 'pdf';

export function DocumentScannerRunner() {
  const { toast } = useToast();
  const [mode, setMode] = React.useState<Mode>('Color');
  const [contrast, setContrast] = React.useState(50);
  const [sharpness, setSharpness] = React.useState(40);
  const [output, setOutput] = React.useState<Output>('image');

  const processor = useToolProcessor({
    tool,
    process: async (files: File[]): Promise<ResultFile[]> => {
      try {
        const result = await api.scan(files, mode, contrast, sharpness, output);
        return [result];
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Scan processing failed.';
        toast({ title: 'Scan failed', description: msg, variant: 'destructive' });
        throw err;
      }
    },
  });

  const hasFiles = processor.files.length > 0;
  const isBusy = processor.status === 'processing';

  return (
    <>
      <ToolPanel
        title="1 · Capture"
        action={hasFiles ? <span className="text-xs text-muted-foreground">{processor.files.length} selected</span> : undefined}
      >
        <UploadZone
          tool={tool}
          files={processor.files}
          onFiles={processor.addFiles}
          onClear={processor.clear}
          onRemove={processor.removeFile}
          disabled={isBusy}
          hint="Tap to open camera, or drag a photo"
        />
        {hasFiles && (
          <div className="mt-5 border-t border-border/60 pt-5">
            <OptionRow label="Scan mode">
              <ChoiceList
                columns={2}
                value={mode}
                onChange={setMode}
                options={[
                  { value: 'Color', label: 'Color', hint: 'Preserve hues' },
                  { value: 'B/W', label: 'B/W document', hint: 'Max contrast' },
                  { value: 'Grayscale', label: 'Grayscale' },
                  { value: 'Enhanced', label: 'Enhanced', hint: 'Auto contrast' },
                ]}
              />
            </OptionRow>
            <div className="mt-4">
              <LabeledSlider
                value={contrast}
                onChange={setContrast}
                min={0}
                max={100}
                step={1}
                label="Contrast"
                format={(v) => `${v}%`}
              />
            </div>
            <div className="mt-4">
              <LabeledSlider
                value={sharpness}
                onChange={setSharpness}
                min={0}
                max={100}
                step={1}
                label="Sharpness"
                format={(v) => `${v}%`}
              />
            </div>
            <div className="mt-4">
              <OptionRow label="Output format">
                <ChoiceList
                  columns={2}
                  value={output}
                  onChange={setOutput}
                  options={[
                    { value: 'image', label: 'Image (PNG)', hint: 'Single or zip' },
                    { value: 'pdf', label: 'PDF', hint: 'All pages' },
                  ]}
                />
              </OptionRow>
            </div>
          </div>
        )}
        {hasFiles && (
          <ToolRunBar
            disabled={isBusy}
            loading={isBusy}
            onRun={() => processor.run()}
            label="Enhance Scan"
            hint="Edge detection + perspective correction"
          />
        )}
      </ToolPanel>

      <ToolPanel title="2 · Result">
        <AnimatePresence mode="wait">
          {processor.status === 'idle' && !hasFiles && (
            <ToolEmptyState key="empty" tool={tool} />
          )}
          {processor.status === 'idle' && hasFiles && (
            <div key="ready" className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-background/30 px-6 py-10 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/60 bg-card/60 text-primary">
                <ScanLine className="h-5 w-5" />
              </span>
              <p className="mt-4 text-sm font-medium text-foreground">
                {processor.files.length} photo{processor.files.length > 1 ? 's' : ''} ready · {formatBytes(processor.files.reduce((s, f) => s + f.file.size, 0))}
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Choose a scan mode, then enhance.
              </p>
            </div>
          )}
          {processor.status === 'processing' && (
            <ProcessingStatus key="status" status="processing" message="Scanning & enhancing…" />
          )}
          {processor.status === 'error' && (
            <ProcessingStatus key="error" status="error" errorMessage={processor.error ?? undefined} />
          )}
          {processor.status === 'success' && processor.results.length > 0 && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="overflow-hidden rounded-2xl border border-success/30 bg-success/[0.04]"
            >
              <div className="flex items-center justify-between border-b border-success/20 px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  <span className="text-sm font-semibold text-foreground">Scan ready</span>
                </div>
                <button
                  onClick={processor.reset}
                  className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  Start over
                </button>
              </div>
              <div className="divide-y divide-border/40">
                {processor.results.map((r, i) => (
                  <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border/60 bg-background/50 text-muted-foreground">
                      {r.kind === 'pdf' ? <FileText className="h-4 w-4" /> : <ImageIcon className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{r.name}</p>
                      <p className="text-xs text-muted-foreground">{formatBytes(r.size)}</p>
                    </div>
                    <Button asChild size="sm" className="gap-1.5">
                      <a href={r.url} download={r.name}>
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </a>
                    </Button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </ToolPanel>
    </>
  );
}
