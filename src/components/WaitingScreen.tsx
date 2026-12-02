'use client';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export function WaitingScreen({ title, body, children }: { title: string; body?: string; children?: ReactNode }) {
  return (
    <div className="card text-center" role="status">
      <div className="mb-4 flex justify-center gap-2" aria-hidden>
        {[0, 1, 2].map((i) => <motion.span key={i} className="h-2.5 w-2.5 rounded-full bg-ink" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1.4, delay: i * 0.25 }} />)}
      </div>
      <h2 className="h-display text-3xl sm:text-4xl">{title}</h2>
      {body && <p className="mx-auto mt-3 max-w-sm text-mute">{body}</p>}
      {children}
    </div>
  );
}
