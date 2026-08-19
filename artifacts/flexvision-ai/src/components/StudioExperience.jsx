import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'wouter';
import { ArrowLeft, Camera, Clock3, LockKeyhole, RotateCcw, ShieldCheck, Sparkles, Trophy } from 'lucide-react';
import { useCamera } from '../hooks/useCamera';
import { usePoseTracking } from '../hooks/usePoseTracking';
import { useSessionStats } from '../hooks/useSessionStats';
import { calculatePoseSimilarity, detectPose, poseFeedback } from '../utils/poseMath';
import { POSE_TARGETS } from '../utils/poseTargets';
import { CameraStage } from './CameraStage';
import { TrackingHud } from './TrackingHud';
import { AnalysisPanel } from './AnalysisPanel';

export function StudioExperience({ initialMode = 'flex' }) {
  const camera = useCamera();
  const [mode, setMode] = useState(initialMode);
  const [targetKey, setTargetKey] = useState('double');
  const [locked, setLocked] = useState(false);
  const [celebration, setCelebration] = useState('');
  const [mirrorScore, setMirrorScore] = useState(0);
  const [repCount, setRepCount] = useState(0);
  const [challengeScore, setChallengeScore] = useState(0);
  const [challengeSeconds, setChallengeSeconds] = useState(30);
  const [challengeActive, setChallengeActive] = useState(initialMode === 'game');
  const lockStartRef = useRef(0);
  const lockCooldownRef = useRef(0);
  const repCooldownRef = useRef(0);
  const sessionStartedRef = useRef(false);
  const { stats, addXp, update } = useSessionStats();
  const target = mode === 'mirror' ? POSE_TARGETS[targetKey].landmarks : null;
  const tracking = usePoseTracking(camera.videoRef, { enabled: camera.status === 'active', target });
  const pose = useMemo(() => detectPose(tracking.landmarks), [tracking.landmarks]);
  const score = mode === 'mirror' ? mirrorScore : pose.score;
  const feedback = mode === 'mirror' ? poseFeedback(tracking.landmarks, target, mirrorScore) : tracking.status === 'tracking' ? (pose.name === 'NO BODY' ? 'Step into frame. Keep your upper body visible.' : pose.score >= 62 ? mode === 'game' ? 'Target detected. Hold the pose to score.' : 'Pose lock detected. Reset, then repeat.' : 'Try lifting your elbows and facing the camera.') : 'Enable camera access to begin local tracking.';

  useEffect(() => {
    if (mode !== 'mirror' || !tracking.landmarks) { setMirrorScore(0); return; }
    const next = calculatePoseSimilarity(tracking.landmarks, target);
    setMirrorScore((old) => old ? Math.round(old * .78 + next * .22) : next);
  }, [tracking.landmarks, target, mode]);

  useEffect(() => {
    if (mode !== 'flex' || !tracking.landmarks || pose.score < 62) { lockStartRef.current = 0; return; }
    const now = performance.now();
    if (!lockStartRef.current) lockStartRef.current = now;
    if (now - lockStartRef.current > 1000 && now - lockCooldownRef.current > 4500) {
      lockCooldownRef.current = now;
      setLocked(true); setCelebration(`+100 XP / ${pose.name}`);
      addXp(100, pose.score);
      window.setTimeout(() => { setLocked(false); setCelebration(''); }, 2300);
    }
  }, [tracking.landmarks, pose, mode, addXp]);

  useEffect(() => {
    if (mode !== 'train' || !tracking.landmarks || pose.score < 62) return;
    const now = performance.now();
    if (now - repCooldownRef.current > 2200) {
      repCooldownRef.current = now;
      setRepCount((value) => value + 1);
      addXp(25, pose.score);
      setCelebration(`REP / ${pose.name}`);
      window.setTimeout(() => setCelebration(''), 1200);
    }
  }, [mode, tracking.landmarks, pose, addXp]);

  useEffect(() => {
    if (mode !== 'game' || !challengeActive) return undefined;
    const timer = window.setInterval(() => setChallengeSeconds((value) => {
      if (value <= 1) {
        window.clearInterval(timer);
        setChallengeActive(false);
        return 0;
      }
      return value - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [mode, challengeActive]);

  useEffect(() => {
    if (mode === 'game' && challengeActive && tracking.landmarks && pose.score >= 62) {
      setChallengeScore((value) => Math.max(value, pose.score));
    }
  }, [mode, challengeActive, tracking.landmarks, pose.score]);

  useEffect(() => update({ selectedMode: mode }), [mode, update]);
  useEffect(() => {
    if (camera.status === 'active' && !sessionStartedRef.current) {
      sessionStartedRef.current = true;
      update({ sessionCount: stats.sessionCount + 1 });
    }
    if (camera.status !== 'active') sessionStartedRef.current = false;
  }, [camera.status, stats.sessionCount, update]);

  if (camera.status !== 'active') return <PermissionGate camera={camera} error={camera.error} mode={mode} />;

  return <div className="mx-auto max-w-[1440px] px-5 pb-16 pt-8 sm:px-8 lg:px-12">
    <div className="mb-7 flex flex-col justify-between gap-5 md:flex-row md:items-end">
       <div><Link href="/" className="mb-5 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[.16em] text-muted-foreground hover:text-primary" data-testid="link-back-home"><ArrowLeft size={13} /> exit chamber</Link><p className="font-mono text-[10px] uppercase tracking-[.2em] text-primary">{mode === 'train' ? '02 / movement protocol' : mode === 'game' ? '03 / challenge protocol' : '01 / camera studio'}</p><h1 className="mt-2 font-display text-4xl font-bold tracking-[-.04em] sm:text-5xl">{mode === 'mirror' ? 'AI POSE MIRROR' : mode === 'train' ? 'TRAIN MODE' : mode === 'game' ? 'GAME MODE' : 'FLEX MODE'}</h1><p className="mt-2 max-w-lg text-sm text-muted-foreground">{mode === 'mirror' ? 'Match the target. Hold the geometry. Beat your score.' : mode === 'train' ? 'Perform a detected pose, reset, and build a real rep count from your local camera feed.' : mode === 'game' ? 'Hold a detected pose during the challenge window. Only live landmarks affect your score.' : 'Show the camera what you have. This prototype reads upper-body geometry locally.'}</p></div>
      <div className="flex items-center gap-2 border border-border bg-card px-3 py-2 font-mono text-[9px] uppercase tracking-[.14em] text-muted-foreground"><ShieldCheck size={14} className="text-primary" /> no uploads / local only</div>
    </div>
     {['flex', 'mirror'].includes(mode) && <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Studio modes">
      {['flex', 'mirror'].map((item) => <button key={item} onClick={() => { setMode(item); setLocked(false); }} className={`border px-4 py-2.5 font-mono text-[10px] uppercase tracking-[.15em] transition-colors ${mode === item ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground'}`} data-testid={`button-mode-${item}`} role="tab" aria-selected={mode === item}>{item === 'flex' ? 'Flex Mode' : 'AI Pose Mirror'}</button>)}
     </div>}
     {mode === 'train' && <div className="mb-4 flex items-center justify-between border border-border bg-card px-4 py-3"><span className="font-mono text-[10px] uppercase tracking-[.15em] text-muted-foreground">detected pose reps</span><span className="font-display text-2xl font-bold text-primary">{repCount}</span></div>}
     {mode === 'game' && <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-accent/40 bg-accent/5 px-4 py-3"><span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[.15em] text-accent"><Trophy size={14} /> live challenge score: {challengeScore}</span><span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[.15em] text-muted-foreground"><Clock3 size={14} /> {challengeActive ? `00:${String(challengeSeconds).padStart(2, '0')}` : 'challenge complete'}</span>{!challengeActive && <button onClick={() => { setChallengeSeconds(30); setChallengeScore(0); setChallengeActive(true); }} className="border border-accent/50 px-3 py-2 font-mono text-[9px] font-bold uppercase tracking-[.12em] text-accent hover:bg-accent hover:text-accent-foreground" data-testid="button-restart-challenge">Restart challenge</button>}</div>}
    {mode === 'mirror' && <div className="mb-4 flex flex-wrap items-center gap-2 border border-border bg-card/70 p-2">
      <span className="px-2 font-mono text-[9px] uppercase tracking-[.16em] text-muted-foreground">target</span>
      {Object.entries(POSE_TARGETS).map(([key, value]) => <button key={key} onClick={() => { setTargetKey(key); setMirrorScore(0); setLocked(false); }} className={`px-3 py-2 font-mono text-[9px] uppercase tracking-[.12em] transition-colors ${targetKey === key ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`} data-testid={`button-target-${key}`}>{value.label}</button>)}
    </div>}
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_350px]">
      <div className="space-y-3"><CameraStage camera={camera} tracking={tracking} target={target}>{locked && <div className="absolute inset-0 grid place-items-center bg-primary/10"><div className="border border-primary bg-background/90 px-7 py-5 text-center shadow-[0_0_40px_hsl(var(--primary)/.2)]"><LockKeyhole className="mx-auto mb-2 text-primary" size={23} /><p className="font-display text-xl font-bold text-primary">POSE LOCKED</p><p className="mt-1 font-mono text-[10px] uppercase tracking-[.16em] text-accent">{celebration}</p></div></div>}{mode === 'mirror' && mirrorScore >= 90 && <div className="absolute left-1/2 top-5 -translate-x-1/2 border border-accent/60 bg-background/85 px-4 py-2 font-display text-sm font-bold uppercase tracking-[.08em] text-accent"><Sparkles className="mr-2 inline-block" size={14} /> perfect match</div>}</CameraStage><TrackingHud tracking={tracking} landmarks={tracking.landmarks} /></div>
      <AnalysisPanel tracking={tracking} pose={mode === 'mirror' ? { ...pose, name: POSE_TARGETS[targetKey].label } : pose} score={score} mode={mode} stats={stats} feedback={feedback} />
    </div>
    {tracking.error && <div className="mt-4 flex flex-col gap-3 border border-accent/40 bg-accent/5 p-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between"><p>{tracking.error}</p><button onClick={() => window.location.reload()} className="flex items-center gap-2 self-start border border-accent/50 px-3 py-2 text-[10px] font-bold uppercase tracking-[.12em] text-accent hover:bg-accent hover:text-accent-foreground" data-testid="button-reload-vision"><RotateCcw size={13} /> Retry vision</button></div>}
  </div>;
}

function PermissionGate({ camera, error, mode = 'flex' }) {
  const label = mode === 'train' ? 'train mode' : mode === 'game' ? 'game mode' : 'camera studio';
  return <div className="mx-auto flex min-h-[calc(100dvh-72px)] max-w-5xl items-center justify-center px-5 py-12 sm:px-8"><div className="relative w-full overflow-hidden border border-border bg-card p-7 sm:p-12"><div className="grid-field pointer-events-none absolute inset-0 opacity-60" /><div className="relative grid gap-10 md:grid-cols-[1.1fr_.9fr] md:items-center"><div><p className="font-mono text-[10px] uppercase tracking-[.2em] text-primary">{label} / initialization</p><h1 className="mt-4 max-w-xl font-display text-4xl font-bold leading-[.95] tracking-[-.05em] sm:text-6xl">CAMERA<br /><span className="text-primary">ACCESS</span><br />REQUIRED.</h1><p className="mt-6 max-w-md text-sm leading-relaxed text-muted-foreground">FLEXVISION reads body landmarks directly in your browser. Camera frames are never uploaded or stored. You can stop the feed at any time.</p><button onClick={camera.start} disabled={camera.status === 'requesting'} className="mt-8 inline-flex items-center gap-3 bg-primary px-5 py-3.5 text-xs font-bold uppercase tracking-[.16em] text-primary-foreground transition-transform hover:-translate-y-0.5 disabled:opacity-60" data-testid="button-enable-camera"><Camera size={16} /> {camera.status === 'requesting' ? 'Requesting access...' : 'Enable camera'}</button>{error && <div className="mt-5 max-w-md border-l-2 border-destructive bg-destructive/10 px-4 py-3 text-xs leading-relaxed text-destructive-foreground"><strong className="block font-mono text-[10px] uppercase tracking-[.14em]">camera access blocked</strong><span className="mt-1 block">{error}</span></div>}</div><div className="relative mx-auto w-full max-w-sm"><div className="aspect-square border border-primary/25 bg-background/60 p-7"><div className="relative h-full w-full border border-border"><span className="absolute -left-px -top-px h-8 w-8 border-l-2 border-t-2 border-primary" /><span className="absolute -bottom-px -right-px h-8 w-8 border-b-2 border-r-2 border-primary" /><div className="absolute inset-0 grid place-items-center"><div className="h-36 w-28 rounded-[45%_45%_30%_30%] border border-primary/50 bg-primary/5 shadow-[0_0_60px_hsl(var(--primary)/.12)]" /><div className="absolute h-56 w-px bg-primary/20" /><div className="absolute w-56 h-px bg-primary/20" /></div><div className="absolute bottom-3 left-3 font-mono text-[8px] uppercase tracking-[.16em] text-muted-foreground">local vision node / ready</div></div></div></div></div></div></div>;
}