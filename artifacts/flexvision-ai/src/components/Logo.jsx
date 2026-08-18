import { Link } from 'wouter';
import { ScanLine } from 'lucide-react';

export function Logo() {
  return <Link href="/" className="flex items-center gap-3 group" data-testid="link-logo" aria-label="FLEXVISION AI home">
    <span className="relative grid h-8 w-8 place-items-center border border-primary/50 bg-primary/10 text-primary">
      <ScanLine size={16} strokeWidth={1.5} />
      <span className="absolute -right-1 -top-1 h-1.5 w-1.5 bg-accent" />
    </span>
    <span className="font-display text-sm font-bold tracking-[.18em] text-foreground transition-colors group-hover:text-primary">FLEXVISION <span className="text-primary">AI</span></span>
  </Link>;
}