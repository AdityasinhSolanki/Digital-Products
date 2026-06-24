'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ScanLine, Menu, ChevronDown, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetClose,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { tools, navLinks, type Tool } from '@/lib/tools';
import { cn } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 w-full">
      <div
        className={cn(
          'border-b transition-all duration-300',
          scrolled
            ? 'border-border/80 bg-background/80 backdrop-blur-xl'
            : 'border-transparent bg-transparent'
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="group flex items-center gap-2.5"
            aria-label="EasyScan home"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-b from-primary to-primary/70 shadow-glow">
              <ScanLine className="h-5 w-5 text-primary-foreground" strokeWidth={2.2} />
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-foreground">
              EasyScan
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="inline-flex h-9 items-center gap-1 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  Tools
                  <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="w-[340px] p-2"
                sideOffset={8}
              >
                <DropdownMenuLabel className="px-2 text-xs font-medium text-muted-foreground">
                  All tools
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="my-1.5" />
                <div className="grid grid-cols-1 gap-0.5">
                  {tools.map((tool) => (
                    <ToolMenuItem key={tool.slug} tool={tool} />
                  ))}
                </div>
                <DropdownMenuSeparator className="my-1.5" />
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/tools" className="flex items-center justify-between">
                    View all tools
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {navLinks.slice(1).map((link) => (
              <NavItem key={link.href} href={link.href} active={pathname === link.href}>
                {link.label}
              </NavItem>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Button asChild size="sm" className="gap-1.5">
              <Link href="/tools">
                Open app
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          <div className="md:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10"
                  aria-label="Open menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[88%] max-w-sm border-border/80 p-0">
                <div className="flex h-full flex-col">
                  <div className="flex h-16 items-center justify-between border-b border-border/80 px-5">
                    <SheetTitle className="flex items-center gap-2.5 text-base font-semibold">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-b from-primary to-primary/70">
                        <ScanLine className="h-4 w-4 text-primary-foreground" strokeWidth={2.2} />
                      </span>
                      EasyScan
                    </SheetTitle>
                    <SheetClose asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <span aria-hidden>×</span>
                      </Button>
                    </SheetClose>
                  </div>

                  <div className="flex-1 overflow-y-auto px-3 py-4">
                    <div className="px-3 pb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Tools
                    </div>
                    <nav className="flex flex-col gap-0.5">
                      {tools.map((tool) => {
                        const Icon = tool.icon;
                        return (
                          <SheetClose asChild key={tool.slug}>
                            <Link
                              href={`/tools/${tool.slug}`}
                              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                            >
                              <Icon className="h-4 w-4 text-primary" />
                              {tool.title}
                            </Link>
                          </SheetClose>
                        );
                      })}
                    </nav>
                  </div>

                  <div className="border-t border-border/80 p-4">
                    <SheetClose asChild>
                      <Button asChild className="w-full gap-1.5">
                        <Link href="/tools">
                          Open app
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    </SheetClose>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}

function NavItem({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex h-9 items-center rounded-md px-3 text-sm font-medium transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        active ? 'text-foreground' : 'text-muted-foreground'
      )}
    >
      {children}
    </Link>
  );
}

function ToolMenuItem({ tool }: { tool: Tool }) {
  const Icon = tool.icon;
  return (
    <DropdownMenuItem asChild className="cursor-pointer p-0">
      <Link
        href={`/tools/${tool.slug}`}
        className="flex items-start gap-3 rounded-md px-2 py-2 outline-none hover:bg-accent"
      >
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-medium text-foreground">{tool.title}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {tool.shortTitle}
          </span>
        </span>
      </Link>
    </DropdownMenuItem>
  );
}
