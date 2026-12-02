'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Check, Loader2, RotateCcw } from 'lucide-react';
import { useCamera } from '@/hooks/useCamera';
import { savePhotos, uploadPhoto } from '@/lib/api';
import type { Identity } from '@/lib/types';
import { CameraView } from './CameraView';
import { Countdown } from './Countdown';
import { PhotoPreview } from './PhotoPreview';

type Shot = { blob: Blob; url: string } | null;
interface Props { sessionId: string; identity: Identity; heading: string; onSaved: () => void }

export function PhotoCapture({ sessionId, identity, heading, onSaved }: Props) {
  const [shots, setShots] = useState<Shot[]>([null, null, null, null]);
  const [phase, setPhase] = useState<'shoot' | 'review'>('shoot');
  const [retakeIdx, setRetakeIdx] = useState<number | null>(null);
  const [counting, setCounting] = useState(false);
  const [flash, setFlash] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const uploaded = useRef<(string | null)[]>([null, null, null, null]); // successful uploads survive retries
  const cam = useCamera(phase === 'shoot');
  const target = retakeIdx ?? shots.findIndex((s) => !s);

  useEffect(() => () => shots.forEach((s) => s && URL.revokeObjectURL(s.url)), []); // eslint-disable-line react-hooks/exhaustive-deps

  async function onCountdownDone() {
    setCounting(false);
    try {
      const blob = await cam.capture();
      setFlash(true); setTimeout(() => setFlash(false), 200);
      const next = shots.map((s, i) => {
        if (i !== target) return s;
        if (s) URL.revokeObjectURL(s.url);
        return { blob, url: URL.createObjectURL(blob) };
      });
      uploaded.current[target] = null;
      setShots(next); setRetakeIdx(null);
      if (next.every(Boolean)) setPhase('review');
    } catch (e) { setError(e instanceof Error ? e.message : 'Capture failed. Try again.'); }
  }

  function retakeAll() {
    shots.forEach((s) => s && URL.revokeObjectURL(s.url));
    uploaded.current = [null, null, null, null]; setShots([null, null, null, null]); setRetakeIdx(null); setError(null); setPhase('shoot');
  }
  function retakeOne(i: number) { setRetakeIdx(i); setError(null); setPhase('shoot'); }

  async function confirm() {
    setSaving(true); setError(null);
    try {
      const results = await Promise.allSettled(shots.map(async (s, i) => {
        if (uploaded.current[i]) return;
        uploaded.current[i] = await uploadPhoto(sessionId, identity.participantId, i + 1, s!.blob);
      }));
      const failed = results.filter((r) => r.status === 'rejected').length;
      if (failed) { setError(`${failed} photo${failed > 1 ? 's' : ''} failed to upload. Check your connection and retry — you won't need to retake them.`); return; }
      await savePhotos(identity, uploaded.current as string[]);
      onSaved();
    } catch (e) { setError(e instanceof Error ? e.message : 'Saving failed. Please retry.'); }
    finally { setSaving(false); }
  }

  const slots = shots.map((s) => s?.url ?? null);
  const taken = shots.filter(Boolean).length;
  return (
    <section className="grid gap-8 pt-4 lg:grid-cols-[1fr_300px] lg:items-start">
      <div className="mx-auto w-full max-w-xl">
        <h1 className="h-display mb-5 text-5xl sm:text-6xl">{heading}</h1>
        {phase === 'shoot' ? (
          <>
            <CameraView videoRef={cam.videoRef} ready={cam.ready} error={cam.error} mirrored={cam.facing === 'user'}
              canSwitch={cam.canSwitch && !counting} onSwitch={cam.switchCamera} onRetry={cam.retry}>
              {!counting && cam.ready && <p className="absolute inset-x-0 bottom-3 text-center text-sm text-white drop-shadow">Get ready! Your moment is about to be captured.</p>}
              <Countdown active={counting} onDone={onCountdownDone} />
              <AnimatePresence>{flash && <motion.div className="absolute inset-0 bg-white" initial={{ opacity: 1 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />}</AnimatePresence>
            </CameraView>
            <div className="mt-5 flex items-center justify-between">
              <div className="flex gap-2" aria-label={`${taken} of 4 photos taken`}>
                {shots.map((s, i) => <span key={i} className={`h-3 w-3 rounded-full ${s ? 'bg-ink' : 'border border-ink/40'}`} />)}
              </div>
              <button onClick={() => { setError(null); setCounting(true); }} disabled={!cam.ready || counting}
                aria-label={`Take photo ${target + 1} of 4`} className="grid h-20 w-20 place-items-center rounded-full border-4 border-ink bg-paper disabled:opacity-40">
                <Camera />
              </button>
              <span className="w-14 text-right text-sm text-mute">{target + 1} / 4</span>
            </div>
          </>
        ) : (
          <div className="card space-y-4">
            <p className="text-lg">Happy with these? Retake any single photo with the round arrow, or start over.</p>
            <div className="flex flex-wrap gap-3">
              <button className="btn-primary" onClick={confirm} disabled={saving}>{saving ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />} {saving ? 'Saving…' : error ? 'Retry upload' : 'Confirm photos'}</button>
              <button className="btn-ghost" onClick={retakeAll} disabled={saving}><RotateCcw size={16} /> Retake all</button>
            </div>
          </div>
        )}
        {error && <p role="alert" className="mt-4 rounded-2xl bg-red-100 px-4 py-3 text-sm text-red-900">{error}</p>}
      </div>
      <PhotoPreview slots={slots} activeIndex={phase === 'shoot' ? target : null} onRetake={phase === 'review' && !saving ? retakeOne : undefined} title="Your half" />
    </section>
  );
}
