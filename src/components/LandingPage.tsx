'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { createSession } from '@/lib/api';
import { saveIdentity } from '@/lib/identity';

// Abstract silhouettes — illustration only, never presented as real photos.
function Silhouette({ tone, flip }: { tone: string; flip?: boolean }) {
  return (
    <div className="relative aspect-square overflow-hidden" style={{ background: tone }} aria-hidden>
      <div className={`absolute bottom-0 h-[38%] w-[62%] rounded-t-full bg-ink/70 ${flip ? 'right-[8%]' : 'left-[8%]'}`} />
      <div className={`absolute top-[22%] h-[30%] w-[30%] rounded-full bg-ink/70 ${flip ? 'right-[24%]' : 'left-[24%]'}`} />
    </div>
  );
}
function DemoStrip({ dark, animate }: { dark?: boolean; animate?: boolean }) {
  const tones = ['#BDB8AE', '#A9A49A', '#CFCAC0', '#9C978D'];
  return (
    <div className={`w-full max-w-[250px] p-3 pb-8 shadow-strip ${dark ? 'bg-ink' : 'bg-white'}`} role="img" aria-label="Example two-person photo strip">
      <div className="grid gap-1.5">
        {tones.map((t, i) => (
          <motion.div key={i} className="grid grid-cols-2 gap-1.5" initial={animate ? { opacity: 0, y: 14 } : false}
            animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.35, duration: 0.5 }}>
            <Silhouette tone={t} /><Silhouette tone={tones[(i + 2) % 4]} flip />
          </motion.div>
        ))}
      </div>
      <p className={`mt-4 text-center font-display text-xl uppercase ${dark ? 'text-cream' : 'text-ink'}`}>You + Me</p>
    </div>
  );
}

const STEPS = [
  ['Take your half', 'Strike four poses with a countdown for each. Retake any you don’t love.'],
  ['Send the link', 'Share it on WhatsApp, Instagram or anywhere. You can close the tab.'],
  ['They take theirs', 'Your person sees your poses and shoots their four, whenever they’re free.'],
  ['Keep the strip', 'Both halves merge into one print you can style, download and share.'],
];

export function LandingPage() {
  const router = useRouter(); const [busy, setBusy] = useState(false); const [error, setError] = useState<string | null>(null);
  async function start() {
    setBusy(true); setError(null);
    try { const { token, identity } = await createSession(); saveIdentity(token, identity); router.push(`/join/${token}`); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not start a session.'); setBusy(false); }
  }
  return (
    <>
      <section className="grid items-center gap-12 pb-24 pt-8 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h1 className="h-display text-[clamp(3.5rem,11vw,8rem)]">Some moments are better together.</h1>
          <p className="mt-6 max-w-lg text-xl text-mute">Even when you’re miles apart, you can still share a photobooth moment.</p>
          <button onClick={start} disabled={busy} className="btn-primary mt-9 px-9 py-4 text-base">
            {busy && <Loader2 className="animate-spin" size={18} />} START A PHOTOBOOTH
          </button>
          {error && <p role="alert" className="mt-4 max-w-md rounded-2xl bg-red-100 px-4 py-3 text-sm text-red-900">{error}</p>}
          <p className="mt-5 text-sm text-mute">Made for best friends, couples and long-distance people.</p>
        </div>
        <div className="flex justify-center"><DemoStrip animate /></div>
      </section>

      <section aria-labelledby="how" className="border-t border-line py-20">
        <h2 id="how" className="h-display text-5xl">How it works</h2>
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <li key={t}><span className="font-display text-5xl text-ink/25">{i + 1}</span><h3 className="mt-2 text-lg font-semibold">{t}</h3><p className="mt-2 text-mute">{d}</p></li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="ex" className="border-t border-line py-20">
        <h2 id="ex" className="h-display text-5xl">Choose your strip</h2>
        <p className="mt-3 max-w-md text-mute">Cream, white, black or film-reel borders, with black-and-white, vintage or warm tones. Illustrations shown here.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-10"><DemoStrip /><DemoStrip dark /></div>
      </section>

      <section aria-labelledby="privacy" className="border-t border-line py-20">
        <h2 id="privacy" className="h-display text-5xl">Privacy</h2>
        <div className="mt-6 max-w-2xl space-y-3 text-mute">
          <p>Your camera only runs on the booth screen, and a photo is taken only after you press the button and a visible countdown ends.</p>
          <p>Photos are stored so the other person can finish the strip. Anyone with your invitation link can view the photos in that session, so share it only with your person. Links expire after 7 days if the strip isn’t finished, and a finished session is kept for 30 days.</p>
        </div>
      </section>

      <footer className="border-t border-line pt-8 text-sm text-mute">OTHER HALF — a photobooth for two people in two places.</footer>
    </>
  );
}
