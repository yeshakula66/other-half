'use client';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { cancelSession } from '@/lib/api';
import { getIdentity, saveIdentity } from '@/lib/identity';
import { isConfigured } from '@/lib/supabase';
import { useSession } from '@/hooks/useSession';
import type { Identity } from '@/lib/types';
import { JoinSession } from './JoinSession';
import { MergePhotos } from './MergePhotos';
import { PhotoCapture } from './PhotoCapture';
import { SessionStatus } from './SessionStatus';
import { ShareLink } from './ShareLink';

export function Room({ token }: { token: string }) {
  const { session, loading, error, refresh } = useSession(token);
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [idReady, setIdReady] = useState(false);
  const [joined, setJoined] = useState(false);
  const [retaking, setRetaking] = useState(false);
  useEffect(() => { setIdentity(getIdentity(token)); setIdReady(true); }, [token]);

  if (!isConfigured) return <p className="card mt-10" role="alert">Supabase isn’t configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.</p>;
  if (loading || !idReady) return <div className="grid place-items-center py-32"><Loader2 className="animate-spin" aria-label="Loading" /></div>;
  if (!session) {
    return error ? (
      <div className="card mt-10 text-center" role="alert"><p>{error}</p><button className="btn-primary mt-4" onClick={refresh}>Try again</button></div>
    ) : <SessionStatus invalid />;
  }

  const banner = error && <p role="alert" className="mb-4 rounded-full bg-ink px-4 py-2 text-center text-sm text-cream">{error} Reconnecting…</p>;
  const urls = (role: 'creator' | 'guest') => {
    const id = session.participants.find((p) => p.role === role)?.id;
    return session.photos.filter((p) => p.participant_id === id).sort((a, b) => a.position - b.position).map((p) => p.photo_url);
  };
  const host = session.participants.find((p) => p.role === 'creator');

  if (session.status === 'both_completed') return <>{banner}<MergePhotos session={session} token={token} /></>;
  if (session.status === 'expired' || session.status === 'cancelled') return <SessionStatus status={session.status} />;

  const mine = identity && session.participants.find((p) => p.id === identity.participantId);
  const me = mine ?? (joined && identity ? { id: identity.participantId, role: identity.role, completed: false, name: identity.name } : undefined);

  if (identity && me) {
    if (me.role === 'creator') {
      if (!me.completed || retaking) {
        return <>{banner}<PhotoCapture sessionId={session.id} identity={identity} heading={retaking ? 'Retake your half' : 'Take your half'}
          onSaved={async () => { await refresh(); setRetaking(false); }} /></>;
      }
      return <>{banner}<ShareLink token={token} photos={urls('creator')} onRetake={() => setRetaking(true)}
        onCancel={async () => { await cancelSession(identity); await refresh(); }} /></>;
    }
    if (!me.completed) {
      return <>{banner}<PhotoCapture sessionId={session.id} identity={identity} heading="Take your half" onSaved={refresh} /></>;
    }
  }

  if (session.status === 'waiting_for_first_person') return <SessionStatus status="waiting_for_first_person" />;
  return <>{banner}<JoinSession token={token} hostName={host?.name === 'Person A' ? '' : host?.name ?? ''} photos={urls('creator')}
    onJoined={(id) => { saveIdentity(token, id); setIdentity(id); setJoined(true); refresh(); }} /></>;
}
