import { Camera, CircleAlert, Scan, VideoOff } from 'lucide-react';

export function CameraStage({ camera, tracking, target = null, children }) {
  const active = camera.status === 'active';
  return <div className="relative overflow-hidden border border-border bg-[#10161d]">
    <div className="relative aspect-video min-h-[320px] overflow-hidden sm:min-h-[430px]">
      {!active && <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_center,hsl(177_90%_53%/.09),transparent_54%)]">
        <div className="text-center">
          <VideoOff className="mx-auto mb-4 text-muted-foreground" size={30} strokeWidth={1.25} />
          <p className="font-display text-sm font-semibold uppercase tracking-[.18em] text-muted-foreground">Camera offline</p>
          <p className="mt-2 max-w-xs text-xs text-muted-foreground/70">Enable the camera to enter the tracking chamber.</p>
        </div>
      </div>}
      <video ref={camera.videoRef} muted playsInline className={`absolute inset-0 h-full w-full object-cover ${active ? 'opacity-100' : 'opacity-0'}`} style={{ transform: 'scaleX(-1)' }} aria-label="Mirrored live camera preview" />
      <canvas ref={tracking.canvasRef} className="pointer-events-none absolute inset-0 h-full w-full object-cover" style={{ transform: 'scaleX(-1)' }} aria-label="Live pose landmark overlay" />
      {active && <><div className="pointer-events-none absolute inset-0 border-[12px] border-background/10" /><div className="scan-line pointer-events-none absolute inset-x-0 top-0 h-px bg-primary/70 shadow-[0_0_18px_hsl(var(--primary))]" /><div className="absolute left-4 top-4 flex items-center gap-2 bg-background/70 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[.16em] text-primary backdrop-blur-sm"><span className="pulse-dot h-1.5 w-1.5 bg-primary" /> local feed</div></>}
      {children}
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 bg-card/80 px-4 py-3">
      <div className="flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[.14em] text-muted-foreground"><span className="flex items-center gap-1.5"><Camera size={13} className={active ? 'text-primary' : ''} /> {active ? 'Camera active' : 'Awaiting access'}</span><span className="hidden items-center gap-1.5 sm:flex"><Scan size={13} /> {tracking.status === 'tracking' ? 'Pose scan live' : tracking.status === 'loading' ? 'Loading vision' : 'Vision standby'}</span></div>
      {tracking.error && <span className="flex items-center gap-1.5 text-[10px] text-accent"><CircleAlert size={13} /> AI unavailable</span>}
    </div>
  </div>;
}