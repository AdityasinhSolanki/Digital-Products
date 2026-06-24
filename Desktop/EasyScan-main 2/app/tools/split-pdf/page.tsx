'use client';

import { notFound } from 'next/navigation';
import { ToolPageLayout } from '@/components/tool-page-layout';
import { getTool } from '@/lib/tools';
import { SplitPdfRunner } from './tool-runner';

export default function Page() {
  const tool = getTool('split-pdf');
  if (!tool) notFound();
  return (
    <ToolPageLayout tool={tool}>
      <SplitPdfRunner />
    </ToolPageLayout>
  );
}
