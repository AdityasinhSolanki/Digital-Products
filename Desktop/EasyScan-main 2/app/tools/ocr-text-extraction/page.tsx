'use client';

import { notFound } from 'next/navigation';
import { ToolPageLayout } from '@/components/tool-page-layout';
import { getTool } from '@/lib/tools';
import { OcrRunner } from './tool-runner';

export default function Page() {
  const tool = getTool('ocr-text-extraction');
  if (!tool) notFound();
  return (
    <ToolPageLayout tool={tool}>
      <OcrRunner />
    </ToolPageLayout>
  );
}
