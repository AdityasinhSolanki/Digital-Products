import Link from 'next/link';
import { ArrowRight, ScanLine, Target, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/motion';

export const metadata = {
  title: 'About — EasyScan',
  description: 'EasyScan is an all-in-one document scanning and PDF toolkit built to feel instant, private, and genuinely useful on any device.',
};

export default function AboutPage() {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[360px] w-[640px] -translate-x-1/2 rounded-full bg-primary/10 blur-[130px]" />
      </div>

      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <Reveal direction="up">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border/60 bg-card/60 text-primary">
            <ScanLine className="h-6 w-6" />
          </span>
          <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Scanning, reimagined for the way you actually work
          </h1>
          <p className="mt-5 text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
            EasyScan started from a simple frustration: the document tools we
            reach for every day are slow, ad-heavy, and treat mobile as an
            afterthought. We set out to build something that feels more like a
            premium native app than a webpage — fast, private, and genuinely
            pleasant to use.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {[
            { icon: Target, title: 'Focused', body: 'Nine tight tools that each do one thing exceptionally well.' },
            { icon: ScanLine, title: 'Universal', body: 'One interface across desktop, tablet, and mobile — no relearning.' },
            { icon: Heart, title: 'Considered', body: 'Micro-interactions and empty states that make every step feel precise.' },
          ].map((card, i) => (
            <Reveal key={card.title} direction="up" delay={i * 0.05}>
              <div className="h-full rounded-2xl border border-border/70 bg-card/50 p-5 backdrop-blur-sm">
                <card.icon className="h-5 w-5 text-primary" />
                <h3 className="mt-3 text-sm font-semibold">{card.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{card.body}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal direction="up" delay={0.1}>
          <div className="mt-14 space-y-5 text-base leading-relaxed text-muted-foreground">
            <p>
              Under the hood, EasyScan is a modern Next.js frontend backed by a
              FastAPI processing service. Files are streamed, processed in
              memory where possible, and purged shortly after — your documents
              never sit on a public dashboard.
            </p>
            <p>
              The toolkit is designed to scale into a native Android app for
              Play Store release, with on-device scanning and OCR planned for a
              future release. The web experience you see today is the
              foundation of that future.
            </p>
          </div>
        </Reveal>

        <Reveal direction="up" delay={0.15}>
          <div className="mt-12 flex flex-col items-start gap-3 rounded-2xl border border-border/70 bg-card/50 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">Want to try it?</h2>
              <p className="text-sm text-muted-foreground">Open the toolkit — no account required.</p>
            </div>
            <Button asChild className="gap-1.5">
              <Link href="/tools">
                Open tools
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
