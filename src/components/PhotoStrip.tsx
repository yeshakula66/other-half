import { Loader2 } from 'lucide-react';

export function PhotoStrip({ src, busy }: { src: string | null; busy: boolean }) {
  return (
    <div className="relative mx-auto w-full max-w-[340px]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src ? <img src={src} alt="Your finished two-person photo strip" className="w-full shadow-strip" /> : <div className="aspect-[1776/3550] w-full bg-line/50" />}
      {busy && <div className="absolute inset-0 grid place-items-center bg-cream/50"><Loader2 className="animate-spin" aria-label="Updating preview" /></div>}
    </div>
  );
}
