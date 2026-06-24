import { Reveal } from '@/components/motion';

export function LegalLayout({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[320px] w-[560px] -translate-x-1/2 rounded-full bg-primary/10 blur-[130px]" />
      </div>
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <Reveal direction="up">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Last updated · {updated}
          </p>
          <h1 className="mt-2 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {title}
          </h1>
        </Reveal>
        <Reveal direction="up" delay={0.1}>
          <div className="prose-invert mt-10 space-y-8 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {children}
          </div>
        </Reveal>
      </div>
    </div>
  );
}

export function LegalSection({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}
