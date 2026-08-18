import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { Logo } from './Logo';

const links = [
  ['/studio', 'Studio'], ['/flex', 'Flex Mode'], ['/mirror', 'Pose Mirror'], ['/train', 'Train'], ['/game', 'Game'], ['/gestures', 'Gestures'], ['/about', 'About'],
];

export function Shell({ children }) {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  return <div className="min-h-[100dvh] bg-background text-foreground">
    <header className="fixed inset-x-0 top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {links.map(([href, label]) => <Link key={href} href={href} data-testid={`link-nav-${label.toLowerCase().replace(' ', '-')}`} className={`relative px-3 py-2 text-[11px] font-semibold uppercase tracking-[.14em] transition-colors ${location === href ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
            {label}{location === href && <span className="absolute inset-x-3 -bottom-[1px] h-px bg-primary" />}
          </Link>)}
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/studio" className="hidden items-center gap-2 border border-primary/50 bg-primary/10 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[.18em] text-primary transition-all hover:bg-primary hover:text-primary-foreground sm:flex" data-testid="link-enter-studio">Enter studio <ArrowUpRight size={14} /></Link>
          <button className="grid h-10 w-10 place-items-center border border-border text-muted-foreground lg:hidden" onClick={() => setOpen(!open)} data-testid="button-mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'}>{open ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </div>
      {open && <nav className="border-t border-border bg-card px-5 py-4 lg:hidden" aria-label="Mobile navigation">
        {links.map(([href, label]) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`block border-b border-border/60 py-3 text-xs font-bold uppercase tracking-[.16em] ${location === href ? 'text-primary' : 'text-muted-foreground'}`} data-testid={`link-mobile-${label.toLowerCase().replace(' ', '-')}`}>{label}</Link>)}
      </nav>}
    </header>
    <main className="pt-[72px]">{children}</main>
  </div>;
}