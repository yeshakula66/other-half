'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadImage, renderStrip, STICKERS, type BorderStyle, type FilterMode } from '@/lib/strip';
import type { SessionView } from '@/lib/types';
import { DownloadStrip } from './DownloadStrip';
import { PhotoStrip } from './PhotoStrip';

const FILTERS: [FilterMode, string][] = [['bw', 'Black & white'], ['vintage', 'Vintage film'], ['warm', 'Warm'], ['none', 'Original color']];
const BORDERS: [BorderStyle, string][] = [['cream', 'Cream'], ['white', 'White'], ['black', 'Black'], ['film', 'Film reel']];

export function MergePhotos({ session, token }: { session: SessionView; token: string }) {
  const creator = session.participants.find((p) => p.role === 'creator'); const guest = session.participants.find((p) => p.role === 'guest');
  const urlsFor = (id?: string) => session.photos.filter((p) => p.participant_id === id).sort((a, b) => a.position - b.position).map((p) => p.photo_url);
  const leftUrls = urlsFor(creator?.id), rightUrls = urlsFor(guest?.id);
  const key = [...leftUrls, ...rightUrls].join('|');

  const [images, setImages] = useState<{ l: HTMLImageElement[]; r: HTMLImageElement[] } | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterMode>('bw'); const [border, setBorder] = useState<BorderStyle>('cream');
  const [brightness, setBrightness] = useState(100); const [contrast, setContrast] = useState(105);
  const [caption, setCaption] = useState(''); const [showDate, setShowDate] = useState(true);
  const [names, setNames] = useState<[string, string]>([creator?.name ?? 'A', guest?.name ?? 'B']);
  const [stickers, setStickers] = useState<string[]>([]);
  const [preview, setPreview] = useState<string | null>(null); const [busy, setBusy] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let off = false; setLoadErr(null);
    if (leftUrls.length !== 4 || rightUrls.length !== 4) { setLoadErr('Some photos are missing from this session.'); return; }
    Promise.all([Promise.all(leftUrls.map(loadImage)), Promise.all(rightUrls.map(loadImage))])
      .then(([l, r]) => { if (!off) setImages({ l, r }); })
      .catch(() => { if (!off) setLoadErr('We couldn’t load all eight photos. Check your connection and retry.'); });
    return () => { off = true; };
  }, [key, attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  const opts = useMemo(() => images && ({ left: images.l, right: images.r, filter, brightness, contrast, border, caption, names, showDate, stickers }), [images, filter, brightness, contrast, border, caption, names, showDate, stickers]);
  const render = useCallback(() => renderStrip({ ...opts!, scale: 1 }), [opts]);

  useEffect(() => {
    if (!opts) return; let off = false; let prev: string | null = null; setBusy(true);
    const t = setTimeout(async () => {
      try {
        const c = await renderStrip({ ...opts, scale: 0.4 });
        const blob: Blob | null = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9));
        if (off || !blob) return; prev = URL.createObjectURL(blob); setPreview((old) => { if (old) URL.revokeObjectURL(old); return prev; });
      } catch { if (!off) setLoadErr('The strip could not be generated. Please retry.'); }
      finally { if (!off) setBusy(false); }
    }, 150);
    return () => { off = true; clearTimeout(t); };
  }, [opts]);

  const shareUrl = `${process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '')}/join/${token}`;
  const toggle = (s: string) => setStickers((a) => (a.includes(s) ? a.filter((x) => x !== s) : [...a, s]));
  const chip = (on: boolean) => `rounded-full border px-4 py-2 text-sm ${on ? 'border-ink bg-ink text-cream' : 'border-line bg-paper'}`;

  return (
    <section className="grid gap-10 pt-4 lg:grid-cols-[360px_1fr] lg:items-start">
      <div className="lg:sticky lg:top-6">
        {loadErr ? (
          <div className="card text-center" role="alert"><p>{loadErr}</p><button className="btn-primary mt-4" onClick={() => setAttempt((a) => a + 1)}>Retry</button></div>
        ) : <PhotoStrip src={preview} busy={busy} />}
      </div>
      <div className="space-y-8">
        <div><h1 className="h-display text-5xl sm:text-7xl">You’re both in the frame!</h1>
          <p className="mt-3 text-lg text-mute">Style your strip, then save it. Anyone with this link can come back to download it.</p></div>
        {opts && <DownloadStrip render={render} shareUrl={shareUrl} />}
        <fieldset className="space-y-3"><legend className="font-semibold">Photo look</legend>
          <div className="flex flex-wrap gap-2">{FILTERS.map(([v, l]) => <button key={v} aria-pressed={filter === v} className={chip(filter === v)} onClick={() => setFilter(v)}>{l}</button>)}</div>
          <label className="block text-sm">Brightness <input type="range" min={60} max={140} value={brightness} onChange={(e) => setBrightness(+e.target.value)} className="w-full accent-ink" /></label>
          <label className="block text-sm">Contrast <input type="range" min={60} max={150} value={contrast} onChange={(e) => setContrast(+e.target.value)} className="w-full accent-ink" /></label>
        </fieldset>
        <fieldset className="space-y-3"><legend className="font-semibold">Border</legend>
          <div className="flex flex-wrap gap-2">{BORDERS.map(([v, l]) => <button key={v} aria-pressed={border === v} className={chip(border === v)} onClick={() => setBorder(v)}>{l}</button>)}</div>
        </fieldset>
        <fieldset className="space-y-3"><legend className="font-semibold">Stickers</legend>
          <div className="flex flex-wrap gap-2">{STICKERS.map((s) => <button key={s} aria-pressed={stickers.includes(s)} aria-label={`Sticker ${s}`} className={`${chip(stickers.includes(s))} text-xl`} onClick={() => toggle(s)}>{s}</button>)}</div>
        </fieldset>
        <fieldset className="space-y-3"><legend className="font-semibold">Text</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <input className="input" aria-label="Left name" maxLength={20} value={names[0]} onChange={(e) => setNames([e.target.value, names[1]])} />
            <input className="input" aria-label="Right name" maxLength={20} value={names[1]} onChange={(e) => setNames([names[0], e.target.value])} />
          </div>
          <input className="input" aria-label="Caption" maxLength={40} placeholder="Add a caption" value={caption} onChange={(e) => setCaption(e.target.value)} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-ink" checked={showDate} onChange={(e) => setShowDate(e.target.checked)} /> Show date stamp</label>
        </fieldset>
      </div>
    </section>
  );
}
