'use client';

import * as React from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  UploadZone,
  ProcessingStatus,
  ResultDownload,
  ToolEmptyState,
  formatBytes,
  type ResultFile,
} from '@/components/tool-parts';
import { ToolPanel, ToolRunBar } from '@/components/tool-page-layout';
import { useToolProcessor } from '@/hooks/use-tool-processor';
import type { Tool } from '@/lib/tools';

export interface ToolRunnerSpec {
  tool: Tool;
  /** Options panel rendered above the Run button. */
  optionsPanel?: React.ReactNode;
  /** Real processor: receives raw File[], returns downloadable results. */
  process: (files: File[]) => Promise<ResultFile[]>;
  runLabel: string;
  runHint?: string;
  emptyHint?: string;
  showOrder?: boolean;
}

export function ToolRunner({ tool, optionsPanel, process, runLabel, runHint, emptyHint, showOrder }: ToolRunnerSpec) {
  const processor = useToolProcessor({ tool, process });

  const hasFiles = processor.files.length > 0;
  const isBusy = processor.status === 'processing';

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
          onMove={showOrder ? processor.moveFile : undefined}
          disabled={isBusy}
          hint={emptyHint}
          showOrder={showOrder}
        />
        {optionsPanel && hasFiles && (
          <div className="mt-5 border-t border-border/60 pt-5">
            {optionsPanel}
          </div>
        )}
        {hasFiles && (
          <ToolRunBar
            disabled={isBusy}
            loading={isBusy}
            onRun={() => processor.run()}
            label={runLabel}
            hint={runHint}
          />
        )}
      </ToolPanel>

      <ToolPanel title="2 · Result">
        <AnimatePresence mode="wait">
          {processor.status === 'idle' && !hasFiles && (
            <ToolEmptyState key="empty" tool={tool} />
          )}
          {processor.status === 'idle' && hasFiles && (
            <ReadyHint key="ready" tool={tool} count={processor.files.length} totalBytes={processor.files.reduce((s, f) => s + f.file.size, 0)} />
          )}
          {processor.status === 'processing' && (
            <ProcessingStatus key="status" status="processing" message={`${runLabel}…`} />
          )}
          {processor.status === 'error' && (
            <ProcessingStatus key="error" status="error" errorMessage={processor.error ?? undefined} />
          )}
          {processor.status === 'success' && processor.results.length > 0 && (
            <ResultDownload key="result" results={processor.results} onReset={processor.reset} />
          )}
        </AnimatePresence>

        {processor.status === 'success' && (
          <div className="mt-4 text-xs text-muted-foreground">
            Output is generated on demand and discarded after download.
          </div>
        )}
      </ToolPanel>
    </>
  );
}

function ReadyHint({ tool, count, totalBytes }: { tool: Tool; count: number; totalBytes: number }) {
  const Icon = tool.icon;
  return (
    <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-background/30 px-6 py-10 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/60 bg-card/60 text-primary">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-4 text-sm font-medium text-foreground">
        {count} file{count > 1 ? 's' : ''} ready · {formatBytes(totalBytes)}
      </p>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Adjust options on the left, then run {tool.title.toLowerCase()}.
      </p>
    </div>
  );
}
