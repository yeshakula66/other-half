'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

export type CameraError = 'denied' | 'none' | 'insecure' | 'unknown' | null;

export function useCamera(enabled: boolean) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<CameraError>(null);
  const [canSwitch, setCanSwitch] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false; setReady(false); setError(null);
    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) { setError('insecure'); return; }
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
        if (cancelled) { s.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = s;
        const v = videoRef.current;
        if (v) { v.srcObject = s; await v.play().catch(() => undefined); }
        setReady(true);
        const devs = await navigator.mediaDevices.enumerateDevices();
        setCanSwitch(devs.filter((d) => d.kind === 'videoinput').length > 1);
      } catch (e) {
        const n = (e as DOMException).name;
        setError(n === 'NotAllowedError' || n === 'SecurityError' ? 'denied' : n === 'NotFoundError' || n === 'OverconstrainedError' ? 'none' : 'unknown');
      }
    })();
    return () => { cancelled = true; streamRef.current?.getTracks().forEach((t) => t.stop()); streamRef.current = null; };
  }, [enabled, facing, attempt]);

  const capture = useCallback((size = 900): Promise<Blob> => new Promise((res, rej) => {
    const v = videoRef.current; if (!v || !v.videoWidth) return rej(new Error('Camera is not ready.'));
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    const ctx = c.getContext('2d'); if (!ctx) return rej(new Error('Canvas is not supported.'));
    const side = Math.min(v.videoWidth, v.videoHeight);
    const sx = (v.videoWidth - side) / 2, sy = (v.videoHeight - side) / 2;
    if (facing === 'user') { ctx.translate(size, 0); ctx.scale(-1, 1); } // mirror selfies like a real booth
    ctx.drawImage(v, sx, sy, side, side, 0, 0, size, size);
    c.toBlob((b) => (b ? res(b) : rej(new Error('Could not capture the photo.'))), 'image/jpeg', 0.9);
  }), [facing]);

  return { videoRef, facing, ready, error, canSwitch, capture,
    switchCamera: () => setFacing((f) => (f === 'user' ? 'environment' : 'user')),
    retry: () => setAttempt((a) => a + 1) };
}
