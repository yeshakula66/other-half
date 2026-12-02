'use client';
import { RotateCcw } from 'lucide-react';

interface Props { slots: (string | null)[]; activeIndex?: number | null; onRetake?: (i: number) => void; title?: string }

export function PhotoPreview({ slots, activeIndex, onRetake, title }: Props) {
  return (
    <figure className="mx-auto w-full max-w-[240px]">
      {title && <figcaption className="mb-3 text-center font-display text-xl uppercase">{title}</figcaption>}
      <div className="flex flex-col gap-1.5 bg-white p-3 shadow-strip">
        {slots.map((src, i) => (
          <div key={i} className={`relative aspect-square overflow-hidden bg-line/60 ${activeIndex === i ? 'ring-2 ring-ink' : ''}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {src ? <img src={src} alt={`Photo ${i + 1}`} className="h-full w-full object-cover grayscale" /> :
              <span className="absolute inset-0 grid place-items-center font-display text-3xl text-mute">{i + 1}</span>}
            {src && onRetake && (
              <button onClick={() => onRetake(i)} aria-label={`Retake photo ${i + 1}`}
                className="absolute bottom-1.5 right-1.5 grid h-9 w-9 place-items-center rounded-full bg-ink/80 text-cream"><RotateCcw size={16} /></button>
            )}
          </div>
        ))}
      </div>
    </figure>
  );
}
