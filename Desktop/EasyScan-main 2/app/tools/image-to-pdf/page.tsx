'use client';

import { notFound } from 'next/navigation';
import { ToolPageLayout } from '@/components/tool-page-layout';
import { getTool } from '@/lib/tools';
import { ImageToPdfRunner } from './tool-runner';

export default function Page() {
  const tool = getTool('image-to-pdf');
  if (!tool) notFound();
  return (
    <ToolPageLayout tool={tool}>
      <ImageToPdfRunner />
    </ToolPageLayout>
  );
}
