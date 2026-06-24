'use client';

import * as React from 'react';
import { ToolRunner } from '@/components/tool-runner';
import { api } from '@/services/api';
import { tools } from '@/lib/tools';
import { ChoiceList, OptionRow, LabeledSlider } from '@/components/tool-options';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { ResultFile } from '@/components/tool-parts';

const tool = tools.find((t) => t.slug === 'split-pdf')!;

type Mode = 'Range' | 'Every';

export function SplitPdfRunner() {
  const { toast } = useToast();
  const [mode, setMode] = React.useState<Mode>('Range');
  const [ranges, setRanges] = React.useState('1-3');
  const [every, setEvery] = React.useState(2);

  const process = React.useCallback(
    async (files: File[]): Promise<ResultFile[]> => {
      if (mode === 'Range' && !ranges.trim()) {
        toast({
          title: 'Page range required',
          description: 'Enter a range like 1-3,5,8-10.',
          variant: 'destructive',
        });
        throw new Error('Page range required.');
      }
      try {
        const result = await api.splitPdf(files, mode, ranges, every);
        return [result];
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to split PDF.';
        toast({ title: 'Split failed', description: msg, variant: 'destructive' });
        throw err;
      }
    },
    [mode, ranges, every, toast]
  );

  return (
    <ToolRunner
      tool={tool}
      runLabel="Split PDF"
      runHint="Output downloads as a PDF or zip"
      process={process}
      optionsPanel={
        <div>
          <OptionRow label="Split mode">
            <ChoiceList
              columns={2}
              value={mode}
              onChange={setMode}
              options={[
                { value: 'Range', label: 'Page range', hint: 'e.g. 1-3, 5' },
                { value: 'Every', label: 'Every N pages' },
              ]}
            />
          </OptionRow>
          <div className="mt-4">
            {mode === 'Range' ? (
              <OptionRow label="Page range">
                <Input
                  value={ranges}
                  onChange={(e) => setRanges(e.target.value)}
                  placeholder="1-3, 5, 8-10"
                />
              </OptionRow>
            ) : (
              <LabeledSlider
                value={every}
                onChange={setEvery}
                min={1}
                max={20}
                step={1}
                label="Pages per file"
                format={(v) => `${v} pg`}
              />
            )}
          </div>
        </div>
      }
    />
  );
}
