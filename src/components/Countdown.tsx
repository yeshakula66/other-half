'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export function Countdown({ active, seconds = 3, onDone }: { active: boolean; seconds?: number; onDone: () => void }) {
  const [n, setN] = useState(seconds);
  const done = useRef(onDone); done.current = onDone;
  useEffect(() => {
    if (!active) return;
    let c = seconds; setN(c);
    const id = setInterval(() => { c -= 1; if (c <= 0) { clearInterval(id); done.current(); } else setN(c); }, 1000);
    return () => clearInterval(id);
  }, [active, seconds]);
  if (!active) return null;
  return (
    <div className="absolute inset-0 grid place-items-center bg-black/25" role="status" aria-live="assertive">
      <AnimatePresence mode="wait">
        <motion.span key={n} initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}
          className="font-display text-[9rem] leading-none text-white drop-shadow-lg">{n}</motion.span>
      </AnimatePresence>
    </div>
  );
}
