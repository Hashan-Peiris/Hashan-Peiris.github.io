import { useSyncExternalStore, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, type LucideIcon } from 'lucide-react';
import AnimatedBackground from '@/components/AnimatedBackground';
import '@/index.css';
import './demos.css';

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
function subscribe(onChange: () => void) {
  motion.addEventListener('change', onChange);
  return () => motion.removeEventListener('change', onChange);
}

interface DemoProps {
  title: string;
  icon: LucideIcon;
  intro: ReactNode;
  next: { href: string; title: string };
  children: ReactNode;
}

export function DemoLayout({ title, icon: Icon, intro, next, children }: DemoProps) {
  const reduced = useSyncExternalStore(subscribe, () => motion.matches);
  return (
    <div className="demo min-h-screen">
      {reduced ? <div className="materials-bg" /> : <AnimatedBackground />}
      <nav aria-label="Portfolio" className="relative border-b border-border/50 bg-background/60">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 text-sm sm:px-8">
          <a className="inline-flex items-center gap-2 text-primary hover:underline" href="/#projects">
            <ArrowLeft size={16} aria-hidden /> Back to Projects
          </a>
          <a href="/" className="font-display text-base font-semibold hover:text-primary">Hashan C. Peiris</a>
        </div>
      </nav>
      <main className="relative mx-auto max-w-5xl px-4 pb-10 pt-7 sm:px-8 sm:pt-10">
        <header className="mb-6">
          <h1 className="flex items-center gap-3 text-[1.625rem] font-bold leading-tight min-[360px]:text-3xl sm:text-5xl">
            <Icon className="hidden shrink-0 text-primary sm:block" size={36} aria-hidden />
            {title}
          </h1>
          <p className="mt-3 max-w-3xl leading-relaxed text-foreground/80 sm:text-lg">{intro}</p>
        </header>
        {children}
        <footer className="mt-6 flex justify-end border-t border-border/50 pt-4 text-sm">
          <a href={next.href} className="inline-flex items-center gap-2 text-primary hover:underline">
            {next.title} <ArrowRight size={16} aria-hidden />
          </a>
        </footer>
      </main>
    </div>
  );
}
