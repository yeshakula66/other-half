import type { Identity } from './types';
// Convenience only: the session itself lives in Supabase. This remembers "which participant am I" on this device.
const k = (token: string) => `otherhalf:${token}`;
export function getIdentity(token: string): Identity | null {
  try { const raw = localStorage.getItem(k(token)); return raw ? (JSON.parse(raw) as Identity) : null; } catch { return null; }
}
export function saveIdentity(token: string, id: Identity) {
  try { localStorage.setItem(k(token), JSON.stringify(id)); } catch { /* private mode */ }
}
export function clearIdentity(token: string) { try { localStorage.removeItem(k(token)); } catch { /* ignore */ } }
