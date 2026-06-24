'use client';

import * as React from 'react';
import { ToolRunner } from '@/components/tool-runner';
import { api } from '@/services/api';
import { tools } from '@/lib/tools';
import { ChoiceList, OptionRow } from '@/components/tool-options';
import { useToast } from '@/hooks/use-toast';
import type { ResultFile } from '@/components/tool-parts';

const tool = tools.find((t) => t.slug === 'image-to-pdf')!;

type PageSize = 'A4' | 'Letter' | 'Fit';
type Orientation = 'Auto' | 'Portrait' | 'Landscape';

export function ImageToPdfRunner() {
  const { toast } = useToast();
  const [pageSize, setPageSize] = React.useState<PageSize>('A4');
  const [orientation, setOrientation] = React.useState<Orientation>('Auto');

  const process = React.useCallback(
    async (files: File[]): Promise<ResultFile[]> => {
      try {
        const result = await api.imageToPdf(files, pageSize, orientation);
        return [result];
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to convert images.';
        toast({ title: 'Conversion failed', description: msg, variant: 'destructive' });
        throw err;
      }
    },
    [pageSize, orientation, toast]
  );

  return (
    <ToolRunner
      tool={tool}
      runLabel="Convert to PDF"
      runHint="Images combine in the order shown"
      showOrder
      process={process}
      optionsPanel={
        <div>
          <OptionRow label="Page size">
            <ChoiceList
              columns={3}
              value={pageSize}
              onChange={setPageSize}
              options={[
                { value: 'A4', label: 'A4' },
                { value: 'Letter', label: 'Letter' },
                { value: 'Fit', label: 'Fit image' },
              ]}
            />
          </OptionRow>
          <div className="mt-4">
            <OptionRow label="Orientation">
              <ChoiceList
                columns={3}
                value={orientation}
                onChange={setOrientation}
                options={[
                  { value: 'Auto', label: 'Auto' },
                  { value: 'Portrait', label: 'Portrait' },
                  { value: 'Landscape', label: 'Landscape' },
                ]}
              />
            </OptionRow>
          </div>
        </div>
      }
    />
  );
}
