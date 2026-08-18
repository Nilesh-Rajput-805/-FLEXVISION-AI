import { Link } from 'wouter';
import { ArrowUpRight, CircleCheck, CircleDashed, Info, Sparkles } from 'lucide-react';

function Bar({ value, tone = 'primary' }) {
  return <div className="h-1.5 overflow-hidden bg-secondary"><div className={`h-full transition-[width] duration-500 ${tone === 'accent' ? 'bg-accent' : 'bg-primary'}`} style={{ width: `${value}%` }} /></div>;
}

export function AnalysisPanel({ tracking, pose, score, mode, stats, feedback }) {
  const active = tracking.status === 'tracking';
  return <aside className="flex flex-col gap-3">
    <div className="border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3"><span className="font-mono text-[10px] uppercase tracking-[.18em] text-muted-foreground">Analysis / {mode === 'mirror' ? 'mirror' : 'flex'}</span><span className={`h-1.5 w-1.5 ${active ? 'pulse-dot bg-primary' : 'bg-muted-foreground'}`} /></div>
      <div className="space-y-5 p-4">
        <div><p className="font-mono text-[9px] uppercase tracking-[.18em] text-muted-foreground">current pose</p><div className="mt-2 flex items-end justify-between gap-3"><h2 className="font-display text-2xl font-bold tracking-tight text-foreground">{pose?.name || 'NO BODY'}</h2>{pose?.score > 0 && <span className="font-mono text-xs text-primary">{pose.score}%</span>}</div></div>
        <div className="space-y-3">
          {[['arm position', pose?.parts?.armPosition || 0], ['symmetry', pose?.parts?.symmetry || 0], ['elbow position', pose?.parts?.elbowPosition || 0], ['pose stability', score || 0]].map(([label, value]) => <div key={label}><div className="mb-1.5 flex justify-between font-mono text-[9px] uppercase tracking-[.1em] text-muted-foreground"><span>{label}</span><span className="text-foreground">{value ? `${value}%` : '--'}</span></div><Bar value={value} /></div>)}
        </div>
        <div className="border-l-2 border-accent bg-accent/5 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground"><span className="mb-1 block font-mono text-[9px] uppercase tracking-[.15em] text-accent">live feedback</span>{feedback}</div>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div className="border border-border bg-card p-4"><p className="font-mono text-[9px] uppercase tracking-[.15em] text-muted-foreground">session xp</p><p className="mt-2 font-display text-2xl font-bold text-foreground">{stats.xp}<span className="ml-1 text-xs font-normal text-primary">XP</span></p></div>
      <div className="border border-border bg-card p-4"><p className="font-mono text-[9px] uppercase tracking-[.15em] text-muted-foreground">best score</p><p className="mt-2 font-display text-2xl font-bold text-foreground">{stats.bestPoseScore}<span className="text-sm text-muted-foreground">%</span></p></div>
    </div>
    <div className="border border-border/70 bg-secondary/40 p-4"><div className="flex gap-3"><Info size={15} className="mt-0.5 shrink-0 text-primary" /><p className="text-xs leading-relaxed text-muted-foreground">Landmarks are processed in this browser. No camera frames leave this device.</p></div></div>
    <Link href={mode === 'mirror' ? '/flex' : '/mirror'} className="group flex items-center justify-between border border-primary/30 bg-primary/5 px-4 py-3 text-xs font-bold uppercase tracking-[.14em] text-primary transition-colors hover:bg-primary hover:text-primary-foreground" data-testid="link-switch-mode"><span className="flex items-center gap-2"><Sparkles size={14} /> {mode === 'mirror' ? 'Try Flex Mode' : 'Try AI Pose Mirror'}</span><ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></Link>
  </aside>;
}

export function Readiness({ tracking }) {
  const rows = [['body landmarks', tracking.status === 'tracking' && !!tracking.landmarks], ['camera feed', true], ['local processing', true]];
  return <div className="space-y-2">{rows.map(([label, good]) => <div key={label} className="flex items-center justify-between text-xs"><span className="text-muted-foreground">{label}</span>{good ? <CircleCheck size={15} className="text-primary" /> : <CircleDashed size={15} className="text-muted-foreground" />}</div>)}</div>;
}