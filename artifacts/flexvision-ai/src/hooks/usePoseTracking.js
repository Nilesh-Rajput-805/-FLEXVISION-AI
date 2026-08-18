import { useEffect, useRef, useState } from 'react';
import { SKELETON_CONNECTIONS } from '../utils/poseTargets';

const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/wasm';
const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

function renderCanvas(canvas, video, landmarks, target) {
  if (!canvas || !video) return;
  const width = video.videoWidth || 640;
  const height = video.videoHeight || 480;
  if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);
  const point = (p) => ({ x: p.x * width, y: p.y * height });
  const drawSkeleton = (points, ghost = false) => {
    if (!points?.length) return;
    ctx.lineWidth = ghost ? Math.max(2, width / 320) : Math.max(2, width / 270);
    ctx.strokeStyle = ghost ? 'rgba(246, 184, 84, .45)' : 'rgba(74, 242, 220, .94)';
    ctx.shadowColor = ghost ? 'rgba(246, 184, 84, .28)' : 'rgba(74, 242, 220, .45)';
    ctx.shadowBlur = ghost ? 8 : 12;
    SKELETON_CONNECTIONS.forEach(([a, b]) => {
      if (!points[a] || !points[b]) return;
      const from = point(points[a]), to = point(points[b]);
      ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
    });
    ctx.shadowBlur = 0;
    points.forEach((p, index) => {
      if (!p || (p.visibility !== undefined && p.visibility < .25)) return;
      const { x, y } = point(p);
      ctx.fillStyle = ghost ? 'rgba(246, 184, 84, .75)' : index < 11 ? '#f6b854' : '#4af2dc';
      ctx.beginPath(); ctx.arc(x, y, ghost ? Math.max(3, width / 220) : Math.max(3, width / 200), 0, Math.PI * 2); ctx.fill();
    });
  };
  const targetInFrame = target && landmarks?.length
    ? (() => {
      const hip = { x: (landmarks[23].x + landmarks[24].x) / 2, y: (landmarks[23].y + landmarks[24].y) / 2 };
      const shoulderWidth = Math.max(Math.abs(landmarks[11].x - landmarks[12].x), .08);
      return target.map((item) => ({ ...item, x: hip.x + item.x * shoulderWidth, y: hip.y + item.y * shoulderWidth }));
    })()
    : null;
  drawSkeleton(targetInFrame, true);
  drawSkeleton(landmarks, false);
}

export function usePoseTracking(videoRef, { enabled = true, target = null, onFrame } = {}) {
  const canvasRef = useRef(null);
  const frameRef = useRef(null);
  const landmarkerRef = useRef(null);
  const callbackRef = useRef(onFrame);
  const targetRef = useRef(target);
  const lastUiRef = useRef(0);
  const previousFrameRef = useRef(0);
  const [state, setState] = useState({ status: 'idle', landmarks: null, fps: 0, confidence: 0, error: '' });
  callbackRef.current = onFrame;
  targetRef.current = target;

  useEffect(() => {
    let cancelled = false;
    let running = true;
    async function load() {
      if (!enabled) { setState((value) => ({ ...value, status: 'idle' })); return; }
      setState((value) => ({ ...value, status: 'loading', error: '' }));
      try {
        const moduleUrl = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/+esm';
        const vision = await import(/* @vite-ignore */ moduleUrl);
        if (cancelled) return;
        const resolver = await vision.FilesetResolver.forVisionTasks(WASM_URL);
        const options = {
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: .45,
          minPosePresenceConfidence: .45,
          minTrackingConfidence: .45,
        };
        let marker;
        try {
          marker = await vision.PoseLandmarker.createFromOptions(resolver, { ...options, baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' } });
        } catch {
          marker = await vision.PoseLandmarker.createFromOptions(resolver, { ...options, baseOptions: { modelAssetPath: MODEL_URL, delegate: 'CPU' } });
        }
        if (cancelled) { marker.close(); return; }
        landmarkerRef.current = marker;
        setState((value) => ({ ...value, status: 'ready' }));
        const loop = () => {
          if (!running) return;
          const video = videoRef.current;
          if (video?.readyState >= 2 && video.videoWidth) {
            const now = performance.now();
            try {
              const result = marker.detectForVideo(video, now);
              const landmarks = result?.landmarks?.[0] || null;
              renderCanvas(canvasRef.current, video, landmarks, targetRef.current);
              const delta = previousFrameRef.current ? now - previousFrameRef.current : 0;
              previousFrameRef.current = now;
              const confidence = landmarks?.length
                ? landmarks.reduce((sum, item) => sum + (item.visibility ?? 0), 0) / landmarks.length
                : 0;
              callbackRef.current?.({ landmarks, confidence, timestamp: now });
              if (now - lastUiRef.current > 180) {
                setState({ status: 'tracking', landmarks, confidence, fps: delta ? Math.round(1000 / delta) : 0, error: '' });
                lastUiRef.current = now;
              }
            } catch (error) {
              if (!cancelled) setState((value) => ({ ...value, status: 'error', error: 'The pose model stopped responding. Reload the studio to try again.' }));
              running = false;
            }
          }
          frameRef.current = requestAnimationFrame(loop);
        };
        frameRef.current = requestAnimationFrame(loop);
      } catch (error) {
        if (!cancelled) setState((value) => ({ ...value, status: 'error', error: 'Pose AI could not load in this browser. The live camera stays local, but no skeleton or score is shown.' }));
      }
    }
    load();
    return () => {
      cancelled = true; running = false;
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      landmarkerRef.current?.close?.();
      landmarkerRef.current = null;
      if (canvasRef.current) canvasRef.current.getContext('2d')?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    };
  }, [enabled, videoRef]);
  return { canvasRef, ...state };
}