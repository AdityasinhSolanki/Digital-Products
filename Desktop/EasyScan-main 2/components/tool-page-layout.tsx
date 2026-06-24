'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Settings2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Reveal } from '@/components/motion';
import { cn } from '@/lib/utils';
import type { Tool } from '@/lib/tools';

interface ToolPageLayoutProps {
  tool: Tool;
  children: React.ReactNode;
  className?: string;
}

export function ToolPageLayout({ tool, children, className }: ToolPageLayoutProps) {
  const Icon = tool.icon;
  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-primary/10 blur-[150px]" />
      </div>

      <div className={cn('mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8', className)}>
        <Button asChild variant="ghost" size="sm" className="mb-6 -ml-2 gap-1.5">
          <Link href="/tools">
            <ArrowLeft className="h-4 w-4" />
            All tools
          </Link>
        </Button>

        <Reveal direction="up">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-border/60 bg-card/60 text-primary">
              <Icon className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
                  {tool.title}
                </h1>
                <Badge variant="secondary" className="font-medium">
                  {tool.category}
                </Badge>
              </div>
              <p className="mt-2 max-w-2xl text-balance text-sm leading-relaxed text-muted-foreground sm:text-base">
                {tool.longDescription}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {tool.features.map((f) => (
                  <span
                    key={f}
                    className="rounded-full border border-border/60 bg-card/40 px-2.5 py-0.5 text-xs text-muted-foreground"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">{children}</div>

        <Reveal direction="up" delay={0.1}>
          <div className="mt-12 flex items-center gap-3 rounded-2xl border border-border/60 bg-card/30 px-5 py-4 text-sm text-muted-foreground">
            <Settings2 className="h-4 w-4 shrink-0 text-primary" />
            <span>
              Processing runs on EasyScan&apos;s FastAPI backend. The endpoint
              <code className="mx-1 rounded bg-background/60 px-1.5 py-0.5 text-xs text-foreground">{tool.endpoint}</code>
              accepts multipart form data and returns the processed file.
            </span>
          </div>
        </Reveal>

        <Reveal direction="up" delay={0.15}>
          <div className="mt-4 flex items-center justify-between rounded-2xl border border-border/60 bg-card/30 px-5 py-4">
            <div>
              <p className="text-sm font-medium text-foreground">Ready for the next step?</p>
              <p className="text-xs text-muted-foreground">
                Pick another tool — the workflow stays identical.
              </p>
            </div>
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <Link href="/tools">
                More tools
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </div>
  );
}

interface ToolCardColumnProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}

export function ToolPanel({ title, children, className, action }: ToolCardColumnProps) {
  return (
    <Reveal direction="up" delay={0.1} className={cn('h-full', className)}>
      <div className="flex h-full flex-col rounded-2xl border border-border/70 bg-card/50 p-5 backdrop-blur-sm sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-foreground">{title}</h2>
          {action}
        </div>
        <div className="flex-1">{children}</div>
      </div>
    </Reveal>
  );
}

export function ToolRunBar({
  disabled,
  loading,
  onRun,
  label,
  hint,
}: {
  disabled: boolean;
  loading: boolean;
  onRun: () => void;
  label: string;
  hint?: string;
}) {
  return (
    <div className="mt-5 flex flex-col gap-2">
      <Button
        onClick={onRun}
        disabled={disabled}
        className="gap-2"
        size="lg"
      >
        {loading ? 'Processing…' : label}
        {!loading && <ArrowRight className="h-4 w-4" />}
      </Button>
      {hint && <p className="text-center text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
