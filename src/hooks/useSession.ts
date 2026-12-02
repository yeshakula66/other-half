'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getSession } from '@/lib/api';
import type { SessionView } from '@/lib/types';

// Polling + refresh-on-focus/online. RLS blocks direct table access, so Postgres Realtime isn't used.
export function useSession(token: string, intervalMs = 5000) {
  const [session, setSession] = useState<SessionView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const last = useRef(''); const done = useRef(false);

  const refresh = useCallback(async () => {
    try {
      const s = await getSession(token); const key = JSON.stringify(s);
      if (key !== last.current) { last.current = key; setSession(s); }
      done.current = s?.status === 'both_completed' || s?.status === 'cancelled' || !s;
      setError(null);
    } catch (e) { setError(e instanceof Error ? e.message : 'Connection problem.'); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => {
    refresh();
    const id = setInterval(() => { if (!document.hidden && !done.current) refresh(); }, intervalMs);
    const onVis = () => { if (!document.hidden) refresh(); };
    document.addEventListener('visibilitychange', onVis); window.addEventListener('online', onVis);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('online', onVis); };
  }, [refresh, intervalMs]);
  return { session, loading, error, refresh };
}
