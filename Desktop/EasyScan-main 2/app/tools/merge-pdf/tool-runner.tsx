'use client';

import * as React from 'react';
import { ToolRunner } from '@/components/tool-runner';
import { api } from '@/services/api';
import { tools } from '@/lib/tools';
import { useToast } from '@/hooks/use-toast';
import type { ResultFile } from '@/components/tool-parts';

const tool = tools.find((t) => t.slug === 'merge-pdf')!;

export function MergePdfRunner() {
  const { toast } = useToast();

  const process = React.useCallback(
    async (files: File[]): Promise<ResultFile[]> => {
      if (files.length < 2) {
        toast({
          title: 'Need at least two PDFs',
          description: 'Upload two or more PDFs to merge.',
          variant: 'destructive',
        });
        throw new Error('At least two PDFs are required.');
      }
      try {
        const result = await api.mergePdf(files);
        return [result];
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to merge PDFs.';
        toast({ title: 'Merge failed', description: msg, variant: 'destructive' });
        throw err;
      }
    },
    [toast]
  );

  return (
    <ToolRunner
      tool={tool}
      runLabel="Merge PDFs"
      runHint="Files merge in the order shown"
      showOrder
      process={process}
    />
  );
}
