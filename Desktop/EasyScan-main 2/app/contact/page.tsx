'use client';

import * as React from 'react';
import { Mail, MessageSquare, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Reveal } from '@/components/motion';
import { useToast } from '@/hooks/use-toast';

export default function ContactPage() {
  const { toast } = useToast();
  const [submitting, setSubmitting] = React.useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 900));
    setSubmitting(false);
    toast({
      title: 'Message sent',
      description: "We'll get back to you within one business day.",
    });
    (e.currentTarget as HTMLFormElement).reset();
  };

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[360px] w-[640px] -translate-x-1/2 rounded-full bg-primary/10 blur-[130px]" />
      </div>

      <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <Reveal direction="up">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary">Contact</span>
          <h1 className="mt-2 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Talk to the EasyScan team
          </h1>
          <p className="mt-4 max-w-xl text-balance text-base leading-relaxed text-muted-foreground">
            Questions, feedback, or a partnership idea? Send us a note and we
            typically reply within one business day.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <Reveal direction="up">
            <div className="space-y-4">
              <ContactItem icon={Mail} label="Email" value="hello@easyscan.app" href="mailto:hello@easyscan.app" />
              <ContactItem icon={MessageSquare} label="Support" value="support@easyscan.app" href="mailto:support@easyscan.app" />
              <ContactItem icon={MapPin} label="Company" value="Remote-first · Worldwide" />
              <div className="rounded-2xl border border-border/70 bg-card/50 p-5 text-sm text-muted-foreground">
                Looking for the API? The endpoints powering this site are a
                clean FastAPI surface. Reach out to request developer access.
              </div>
            </div>
          </Reveal>

          <Reveal direction="up" delay={0.1}>
            <form onSubmit={onSubmit} className="rounded-2xl border border-border/70 bg-card/50 p-6 backdrop-blur-sm sm:p-7">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" name="name" required placeholder="Ada Lovelace" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" required placeholder="ada@example.com" />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" name="subject" required placeholder="How can we help?" />
              </div>
              <div className="mt-4 space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" name="message" required rows={5} placeholder="Tell us what you're working on…" />
              </div>
              <Button type="submit" disabled={submitting} className="mt-6 w-full gap-2 sm:w-auto">
                {submitting ? 'Sending…' : 'Send message'}
              </Button>
            </form>
          </Reveal>
        </div>
      </div>
    </div>
  );
}

function ContactItem({ icon: Icon, label, value, href }: { icon: typeof Mail; label: string; value: string; href?: string }) {
  const content = (
    <div className="flex items-start gap-3 rounded-2xl border border-border/70 bg-card/50 p-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-background/50 text-primary">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
  return href ? <a href={href} className="block transition-opacity hover:opacity-80">{content}</a> : content;
}
