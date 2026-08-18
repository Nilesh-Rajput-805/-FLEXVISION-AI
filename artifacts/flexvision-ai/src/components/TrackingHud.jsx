import { Activity, Gauge, LocateFixed, ScanFace } from 'lucide-react';

export function TrackingHud({ tracking, landmarks }) {
  const active = tracking.status === 'tracking';
  const values = [
    ['body tracking', active ? 'ACTIVE' : tracking.status === 'loading' ? 'LOADING' : 'STANDBY', Activity],
    ['landmarks', landmarks?.length ? String(landmarks.length).padStart(2, '0') : '--', LocateFixed],
    ['fps', tracking.fps ? String(tracking.fps) : '--', Gauge],
    ['confidence', landmarks ? `${Math.round(tracking.confidence * 100)}%` : '--', ScanFace],
  ];
  return <div className="grid grid-cols-2 border border-border bg-card/70 sm:grid-cols-4">
    {values.map(([label, value, Icon], index) => <div key={label} className={`flex items-center gap-3 px-3 py-3 ${index > 0 ? 'border-l border-border' : ''}`}>
      <Icon size={14} className={active ? 'text-primary' : 'text-muted-foreground'} strokeWidth={1.5} />
      <div><p className="font-mono text-[9px] uppercase tracking-[.15em] text-muted-foreground">{label}</p><p className={`mt-0.5 font-display text-xs font-bold tracking-[.08em] ${active ? 'text-primary' : 'text-muted-foreground'}`}>{value}</p></div>
    </div>)}
  </div>;
}