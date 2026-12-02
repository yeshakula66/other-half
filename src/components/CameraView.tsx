'use client';
import type { RefObject, ReactNode } from 'react';
import { CameraOff, Loader2, RefreshCw, SwitchCamera } from 'lucide-react';
import type { CameraError } from '@/hooks/useCamera';

const ERRORS: Record<Exclude<CameraError, null>, string> = {
  denied: 'Camera access is blocked. Allow the camera for this site in your browser settings, then try again.',
  none: 'No camera was found on this device. Connect a camera or open the link on a phone or laptop.',
  insecure: 'Your browser cannot open the camera here. Use a recent browser over a secure (https) connection.',
  unknown: 'The camera could not start. Close other apps using the camera and try again.',
};

interface Props { videoRef: RefObject<HTMLVideoElement | null>; ready: boolean; error: CameraError; mirrored: boolean;
  canSwitch: boolean; onSwitch: () => void; onRetry: () => void; children?: ReactNode }

export function CameraView({ videoRef, ready, error, mirrored, canSwitch, onSwitch, onRetry, children }: Props) {
  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-3xl bg-ink">
      <video ref={videoRef} playsInline muted autoPlay aria-label="Live camera preview"
        className={`h-full w-full object-cover ${mirrored ? '-scale-x-100' : ''} ${ready ? '' : 'invisible'}`} />
      {!ready && !error && <div className="absolute inset-0 grid place-items-center text-cream"><Loader2 className="animate-spin" aria-label="Starting camera" /></div>}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center text-cream" role="alert">
          <CameraOff size={36} /><p className="max-w-xs text-sm">{ERRORS[error]}</p>
          <button className="btn bg-cream text-ink" onClick={onRetry}><RefreshCw size={16} /> Try again</button>
        </div>
      )}
      {ready && canSwitch && (
        <button onClick={onSwitch} aria-label="Switch camera" className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-black/45 text-white"><SwitchCamera size={20} /></button>
      )}
      {children}
    </div>
  );
}
