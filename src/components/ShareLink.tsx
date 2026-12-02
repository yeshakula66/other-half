'use client';
import { useState } from 'react';
import { Copy, Check, MessageCircle, RotateCcw, Send, XCircle } from 'lucide-react';
import { PhotoPreview } from './PhotoPreview';
import { WaitingScreen } from './WaitingScreen';

interface Props { token: string; photos: string[]; onRetake: () => void; onCancel: () => Promise<void> }

export function ShareLink({ token, photos, onRetake, onCancel }: Props) {
  const base = process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '');
  const url = `${base}/join/${token}`;
  const text = 'Take your half of our photobooth strip with me:';
  const [copied, setCopied] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  async function copy() {
    try { await navigator.clipboard.writeText(url); }
    catch { const t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  }
  async function share() { try { await navigator.share({ title: 'OTHER HALF', text, url }); } catch { /* dismissed */ } }
  async function cancel() {
    if (!confirm('Cancel this invitation? The link will stop working.')) return;
    try { await onCancel(); } catch (e) { setMsg(e instanceof Error ? e.message : 'Could not cancel.'); }
  }

  return (
    <section className="grid gap-10 pt-4 lg:grid-cols-[1fr_280px] lg:items-start">
      <div className="space-y-6">
        <div>
          <h1 className="h-display text-5xl sm:text-7xl">Your half is ready</h1>
          <p className="mt-4 max-w-md text-lg text-mute">Send this link to your person. They’ll see the poses you left them and finish each photo from their room.</p>
        </div>
        <div className="card space-y-4">
          <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label="Invitation link" className="input text-sm" />
          <div className="flex flex-wrap gap-3">
            {canShare && <button className="btn-primary" onClick={share}><Send size={16} /> Send link</button>}
            <button className={canShare ? 'btn-ghost' : 'btn-primary'} onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Copied' : 'Copy link'}</button>
            <a className="btn-ghost" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}><MessageCircle size={16} /> WhatsApp</a>
          </div>
        </div>
        <WaitingScreen title="Your other half is still getting ready." body="You can close this page. Open the link again any time to check, or to download the finished strip." />
        <div className="flex flex-wrap gap-3">
          <button className="btn-ghost" onClick={onRetake}><RotateCcw size={16} /> Retake my photos</button>
          <button className="btn-ghost" onClick={cancel}><XCircle size={16} /> Cancel invitation</button>
        </div>
        {msg && <p role="alert" className="text-sm text-red-800">{msg}</p>}
      </div>
      <PhotoPreview slots={photos} title="Your half" />
    </section>
  );
}
