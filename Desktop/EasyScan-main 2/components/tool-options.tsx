'use client';

import * as React from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';

export function OptionRow({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </Label>
      {description && <p className="mb-2 mt-1 text-xs text-muted-foreground">{description}</p>}
      <div className="mt-2">{children}</div>
    </div>
  );
}

export function ChoiceList<T extends string>({
  value,
  onChange,
  options,
  columns = 1,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; hint?: string }[];
  columns?: 1 | 2 | 3;
}) {
  const colsClass = columns === 3 ? 'grid-cols-3' : columns === 2 ? 'grid-cols-2' : 'grid-cols-1';
  return (
    <RadioGroup value={value} onValueChange={(v) => onChange(v as T)} className={cn('grid gap-2', colsClass)}>
      {options.map((o) => (
        <label
          key={o.value}
          htmlFor={`opt-${o.value}`}
          className={cn(
            'flex cursor-pointer items-start gap-2.5 rounded-xl border px-3.5 py-2.5 transition-colors',
            value === o.value ? 'border-primary/40 bg-primary/5' : 'border-border/60 bg-background/40 hover:bg-accent'
          )}
        >
          <RadioGroupItem value={o.value} id={`opt-${o.value}`} className="mt-0.5" />
          <span className="min-w-0">
            <span className="block text-sm font-medium text-foreground">{o.label}</span>
            {o.hint && <span className="block text-xs text-muted-foreground">{o.hint}</span>}
          </span>
        </label>
      ))}
    </RadioGroup>
  );
}

export function LabeledSlider({
  value,
  onChange,
  min,
  max,
  step,
  label,
  format,
}: {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  label: string;
  format?: (v: number) => string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</Label>
        <span className="text-xs font-medium text-foreground">{format ? format(value) : value}</span>
      </div>
      <Slider value={[value]} onValueChange={([v]) => onChange(v)} min={min} max={max} step={step} className="mt-2.5" />
    </div>
  );
}
