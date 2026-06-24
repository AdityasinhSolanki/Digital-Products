'use client';

import * as React from 'react';
import { ToolRunner } from '@/components/tool-runner';
import { api } from '@/services/api';
import { tools } from '@/lib/tools';
import { ChoiceList, OptionRow } from '@/components/tool-options';
import { useToast } from '@/hooks/use-toast';
import type { ResultFile } from '@/components/tool-parts';

const tool = tools.find((t) => t.slug === 'compress-pdf')!;

type Level = 'Light' | 'Balanced' | 'Strong';

export function CompressPdfRunner() {
  const { toast } = useToast();
  const [level, setLevel] = React.useState<Level>('Balanced');

  const process = React.useCallback(
    async (files: File[]): Promise<ResultFile[]> => {
      try {
        const result = await api.compressPdf(files, level);
        return [result];
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to compress PDF.';
        toast({ title: 'Compression failed', description: msg, variant: 'destructive' });
        throw err;
      }
    },
    [level, toast]
  );

  return (
    <ToolRunner
      tool={tool}
      runLabel="Compress PDF"
      runHint="Higher compression may reduce image sharpness"
      process={process}
      optionsPanel={
        <OptionRow label="Compression level">
          <ChoiceList
            value={level}
            onChange={setLevel}
            options={[
              { value: 'Light', label: 'Light', hint: 'Best quality · ~30% smaller' },
              { value: 'Balanced', label: 'Balanced', hint: 'Recommended · ~55% smaller' },
              { value: 'Strong', label: 'Strong', hint: 'Smallest · ~78% smaller' },
            ]}
          />
        </OptionRow>
      }
    />
  );
}
