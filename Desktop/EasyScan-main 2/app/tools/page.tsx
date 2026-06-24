'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ToolCard } from '@/components/tool-card';
import { Reveal } from '@/components/motion';
import { tools } from '@/lib/tools';

export default function ToolsPage() {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-primary/10 blur-[140px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Button asChild variant="ghost" size="sm" className="mb-6 -ml-2 gap-1.5">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Back home
          </Link>
        </Button>

        <Reveal direction="up">
          <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            All tools
          </h1>
          <p className="mt-3 max-w-2xl text-balance text-base leading-relaxed text-muted-foreground">
            Six focused utilities for scanning, converting, and organizing
            documents. Pick one and get straight to work.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {tools.map((tool, i) => (
            <Reveal key={tool.slug} direction="up" delay={i * 0.05}>
              <ToolCard tool={tool} />
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
