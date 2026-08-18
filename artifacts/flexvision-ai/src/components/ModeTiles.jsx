import { Link } from 'wouter';
import { Crosshair, Gamepad2, Hand, Dumbbell, ScanFace } from 'lucide-react';

const modes = [
  ['/flex', 'Flex Mode', 'Geometry-based pose recognition', Crosshair, 'live'],
  ['/mirror', 'Pose Mirror', 'Match a target skeleton', ScanFace, 'live'],
  ['/train', 'Train', 'Squats, curls, push-ups', Dumbbell, 'staged'],
  ['/game', 'Game', 'Timed pose challenges', Gamepad2, 'staged'],
  ['/gestures', 'Gestures', 'Hands as a controller', Hand, 'planned'],
];
export function ModeTiles() {
  return <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">{modes.map(([href, name, copy, Icon, state]) => <Link key={href} href={href} className="group border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:bg-secondary" data-testid={`link-mode-${name.toLowerCase().replace(' ', '-')}`}>
    <div className="flex items-start justify-between"><Icon size={18} strokeWidth={1.5} className="text-primary" /><span className={`font-mono text-[8px] uppercase tracking-[.12em] ${state === 'live' ? 'text-primary' : 'text-muted-foreground'}`}>{state}</span></div>
    <p className="mt-8 font-display text-sm font-bold uppercase tracking-[.05em]">{name}</p><p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{copy}</p>
  </Link>)}</div>;
}