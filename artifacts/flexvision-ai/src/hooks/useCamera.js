import { useCallback, useEffect, useRef, useState } from 'react';

export function useCamera() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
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
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setStatus('active');
      return true;
    } catch (reason) {
      const name = reason?.name || '';
      const message = name === 'NotAllowedError' || name === 'PermissionDeniedError'
        ? 'Camera permission is blocked. Allow camera access in your browser settings, then try again.'
        : name === 'NotFoundError'
          ? 'No camera was found. Connect a camera and try again.'
          : 'The camera could not be started. Close other camera apps and try again.';
      setError(message);
      setStatus('error');
      return false;
    }
  }, []);

  useEffect(() => () => stop(), [stop]);
  return { videoRef, stream: streamRef.current, status, error, start, stop };
}