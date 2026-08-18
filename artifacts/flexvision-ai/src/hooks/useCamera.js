import { useCallback, useEffect, useRef, useState } from 'react';

export function useCamera() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [stream, setStream] = useState(null);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setStream(null);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }
    setStatus('idle');
  }, []);

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('This browser does not expose camera access. Try a current Chrome, Safari, or Firefox build.');
      setStatus('error');
      return false;
    }
    setStatus('requesting');
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: 'user' }, width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      setStream(stream);
      setStatus('active');
      return true;
    } catch (reason) {
      const name = reason?.name || '';
      const message = name === 'NotAllowedError' || name === 'PermissionDeniedError'
        ? 'Camera permission is blocked. Allow camera access in your browser settings, then try again.'
        : name === 'NotFoundError'
          ? 'No camera was found. Connect a camera and try again.'
          : name === 'NotReadableError'
            ? 'The camera is already in use by another app. Close that app and try again.'
            : name === 'SecurityError'
              ? 'Camera access is unavailable in this browser context. Open the app over HTTPS and try again.'
              : name === 'OverconstrainedError'
                ? 'The requested camera settings are not supported. Try another camera or browser.'
          : 'The camera could not be started. Close other camera apps and try again.';
      setError(message);
      setStatus('error');
      return false;
    }
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !stream) return undefined;

    let cancelled = false;
    video.muted = true;
    video.playsInline = true;
    video.srcObject = stream;

    const playVideo = async () => {
      if (cancelled) return;
      try {
        await video.play();
      } catch (reason) {
        if (!cancelled && reason?.name !== 'AbortError') {
          setError('The camera opened but the video preview could not start. Press enable camera again.');
          setStatus('error');
        }
      }
    };

    if (video.readyState >= 1) {
      playVideo();
    } else {
      video.addEventListener('loadedmetadata', playVideo, { once: true });
    }

    return () => {
      cancelled = true;
      video.removeEventListener('loadedmetadata', playVideo);
    };
  }, [stream]);

  useEffect(() => () => stop(), [stop]);
  return { videoRef, stream, status, error, start, stop };
}