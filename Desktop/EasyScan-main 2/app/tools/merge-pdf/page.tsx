'use client';

import { notFound } from 'next/navigation';
import { ToolPageLayout } from '@/components/tool-page-layout';
import { getTool } from '@/lib/tools';
import { MergePdfRunner } from './tool-runner';

export default function Page() {
  const tool = getTool('merge-pdf');
  if (!tool) notFound();
  return (
    <ToolPageLayout tool={tool}>
      <MergePdfRunner />
    </ToolPageLayout>
  );
}
