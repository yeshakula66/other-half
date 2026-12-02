import { supabase, isConfigured } from './supabase';
import type { Identity, SessionView } from './types';

const MESSAGES: Record<string, string> = {
  invalid_link: 'This invitation link is not valid. Check that you copied the whole link.',
  expired: 'This photobooth session has expired. Ask your person to start a new one.',
  cancelled: 'This photobooth session was cancelled by its creator.',
  not_open: 'This photobooth is not open for joining right now.',
  already_joined: 'Someone has already joined this photobooth. Only one other person can join.',
  unauthorized: 'We could not verify you for this session. Reopen the link on the device you started with.',
  closed: 'This session can no longer be changed.',
  incomplete: 'All four photos are needed before saving.',
  bad_url: 'A photo upload looked invalid. Please retake and try again.',
};
export class ApiError extends Error {}
function fail(message?: string): never {
  if (!isConfigured) throw new ApiError('The app is not connected to Supabase yet. Add the environment variables and redeploy.');
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new ApiError("You're offline. Check your connection and try again.");
  throw new ApiError((message && MESSAGES[message]) || 'Something went wrong. Please try again.');
}

export async function createSession(name?: string): Promise<{ token: string; identity: Identity; sessionId: string }> {
  const { data, error } = await supabase.rpc('create_session', { p_name: name ?? 'Person A' });
  if (error || !data) fail(error?.message);
  const d = data as { session_id: string; token: string; participant_id: string; secret: string };
  return { token: d.token, sessionId: d.session_id, identity: { participantId: d.participant_id, secret: d.secret, role: 'creator', name: name || 'Person A' } };
}

export async function getSession(token: string): Promise<SessionView | null> {
  const { data, error } = await supabase.rpc('get_session', { p_token: token });
  if (error) fail(error.message);
  return (data as SessionView | null) ?? null;
}

export async function joinSession(token: string, name: string): Promise<Identity> {
  const { data, error } = await supabase.rpc('join_session', { p_token: token, p_name: name });
  if (error || !data) fail(error?.message);
  const d = data as { participant_id: string; secret: string; name: string };
  return { participantId: d.participant_id, secret: d.secret, role: 'guest', name: d.name };
}

export async function uploadPhoto(sessionId: string, participantId: string, position: number, blob: Blob): Promise<string> {
  const path = `${sessionId}/${participantId}/${position}-${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
  if (error) throw new ApiError('A photo failed to upload. Your photos are safe — tap retry.');
  return supabase.storage.from('photos').getPublicUrl(path).data.publicUrl;
}

export async function savePhotos(identity: Identity, urls: string[]) {
  const { error } = await supabase.rpc('save_photos', { p_participant: identity.participantId, p_secret: identity.secret, p_urls: urls });
  if (error) fail(error.message);
}

export async function cancelSession(identity: Identity) {
  const { error } = await supabase.rpc('cancel_session', { p_participant: identity.participantId, p_secret: identity.secret });
  if (error) fail(error.message);
}
