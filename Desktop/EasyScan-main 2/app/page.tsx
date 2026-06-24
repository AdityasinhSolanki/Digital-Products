'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { ToolCard } from '@/components/tool-card';
import { Reveal } from '@/components/motion';
import { tools } from '@/lib/tools';

export default function Home() {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-primary/10 blur-[150px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <Reveal direction="up" className="mx-auto max-w-2xl text-center">
          <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
            EasyScan
          </h1>
          <p className="mt-4 text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
            Scan, convert, and manage documents — six focused tools, one
            consistent workflow.
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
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
