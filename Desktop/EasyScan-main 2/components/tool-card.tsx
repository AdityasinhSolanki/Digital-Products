'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Tool } from '@/lib/tools';

interface ToolCardProps {
  tool: Tool;
  href?: string;
  className?: string;
}

export function ToolCard({ tool, href, className }: ToolCardProps) {
  const Icon = tool.icon;
  const target = href ?? `/tools/${tool.slug}`;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className={cn(
        'group relative h-full overflow-hidden rounded-2xl border border-border/70 bg-card/60 backdrop-blur-sm transition-colors hover:border-border',
        className
      )}
    >
      <Link
        href={target}
        className="flex h-full flex-col gap-4 p-5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-primary/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />

        <div className="flex items-start justify-between">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/60 bg-background/60 transition-colors group-hover:border-primary/30 group-hover:bg-primary/10">
            <Icon className="h-5 w-5 text-foreground transition-colors group-hover:text-primary" />
          </span>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
        </div>

        <div className="flex-1">
          <h3 className="text-[15px] font-semibold tracking-tight text-foreground">
            {tool.title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {tool.description}
          </p>
        </div>

        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70">
          {tool.category}
        </span>
      </Link>
    </motion.div>
  );
}
