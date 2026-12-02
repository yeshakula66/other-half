'use client';
import { useState } from 'react';
import { Copy, Download, MessageCircle, Share2 } from 'lucide-react';
import { canvasToBlob } from '@/lib/strip';

interface Props { render: () => Promise<HTMLCanvasElement>; shareUrl: string }

export function DownloadStrip({ render, shareUrl }: Props) {
  const [busy, setBusy] = useState<string | null>(null); const [note, setNote] = useState<string | null>(null);
  const canCopy = typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write;
  const canShare = typeof navigator.share === 'function';

  async function run(label: string, fn: () => Promise<void>) {
    setBusy(label); setNote(null);
    try { await fn(); } catch (e) { setNote(e instanceof Error ? `${e.message} Please try again.` : 'Something failed. Please try again.'); }
    finally { setBusy(null); }
  }
  const save = (type: 'image/png' | 'image/jpeg') => run(type, async () => {
    const blob = await canvasToBlob(await render(), type);
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `other-half.${type === 'image/png' ? 'png' : 'jpg'}`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    setNote('Saved to your device.');
  });
  const copy = () => run('copy', async () => {
    const png = render().then((c) => canvasToBlob(c, 'image/png')); // promise keeps Safari's user-gesture rule happy
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]); setNote('Image copied.');
  });
  const share = () => run('share', async () => {
    const blob = await canvasToBlob(await render(), 'image/jpeg');
    const file = new File([blob], 'other-half.jpg', { type: 'image/jpeg' });
    try {
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'OTHER HALF' });
      else await navigator.share({ title: 'OTHER HALF', url: shareUrl });
    } catch (e) { if ((e as DOMException).name !== 'AbortError') throw e; }
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <button className="btn-primary" onClick={() => save('image/png')} disabled={!!busy}><Download size={16} /> PNG</button>
        <button className="btn-primary" onClick={() => save('image/jpeg')} disabled={!!busy}><Download size={16} /> JPEG</button>
        {canCopy && <button className="btn-ghost" onClick={copy} disabled={!!busy}><Copy size={16} /> Copy image</button>}
        {canShare && <button className="btn-ghost" onClick={share} disabled={!!busy}><Share2 size={16} /> Share</button>}
        <a className="btn-ghost" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Our photobooth strip is ready: ${shareUrl}`)}`}><MessageCircle size={16} /> WhatsApp</a>
      </div>
      {note && <p role="status" className="text-sm text-mute">{note}</p>}
    </div>
  );
}
