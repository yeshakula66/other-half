'use client';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { joinSession } from '@/lib/api';
import type { Identity } from '@/lib/types';
import { PhotoPreview } from './PhotoPreview';

interface Props { token: string; hostName: string; photos: string[]; onJoined: (id: Identity) => void }

export function JoinSession({ token, hostName, photos, onJoined }: Props) {
  const [name, setName] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState<string | null>(null);
  async function join(e: React.FormEvent) {
    e.preventDefault(); if (!name.trim()) { setError('Enter a name or nickname first.'); return; }
    setBusy(true); setError(null);
    try { onJoined(await joinSession(token, name.trim())); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not join.'); setBusy(false); }
  }
  return (
    <section className="grid items-center gap-10 pt-4 lg:grid-cols-2">
      <div>
        <h1 className="h-display text-5xl sm:text-7xl">Your other half is waiting</h1>
        <p className="mt-4 max-w-md text-lg text-mute">{hostName ? `${hostName} has` : 'Someone has'} already taken their pictures. Now it’s your turn.</p>
        <form onSubmit={join} className="mt-8 max-w-md space-y-4">
          <label className="block text-sm font-medium" htmlFor="name">Your name or nickname</label>
          <input id="name" className="input" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Maya" autoComplete="nickname" />
          <button className="btn-primary w-full sm:w-auto" disabled={busy}>{busy && <Loader2 className="animate-spin" size={16} />} Join the photobooth</button>
          {error && <p role="alert" className="rounded-2xl bg-red-100 px-4 py-3 text-sm text-red-900">{error}</p>}
          <p className="text-xs text-mute">Next, your browser will ask to use your camera. Nothing is captured until you press the button and the countdown finishes.</p>
        </form>
      </div>
      <PhotoPreview slots={photos} title={hostName || 'Their half'} />
    </section>
  );
}
