'use client';

import { notFound } from 'next/navigation';
import { ToolPageLayout } from '@/components/tool-page-layout';
import { getTool } from '@/lib/tools';
import { DocumentScannerRunner } from './tool-runner';

export default function Page() {
  const tool = getTool('document-scanner');
  if (!tool) notFound();
  return (
    <ToolPageLayout tool={tool}>
      <DocumentScannerRunner />
    </ToolPageLayout>
  );
}
