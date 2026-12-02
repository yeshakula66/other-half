import type { SessionStatus as Status } from '@/lib/types';
import Link from 'next/link';

const COPY: Record<Status, { title: string; body: string }> = {
  waiting_for_first_person: { title: 'This photobooth isn’t ready yet', body: 'The person who made this link hasn’t finished their photos. Check back in a little while.' },
  waiting_for_second_person: { title: 'Waiting for the second person', body: 'One half is done. The other is on the way.' },
  both_completed: { title: 'You’re both in the frame!', body: 'Both halves are in. Your strip is ready.' },
  expired: { title: 'This session has expired', body: 'Photobooth links last 7 days until both halves are done. Start a new one and send a fresh link.' },
  cancelled: { title: 'This session was cancelled', body: 'The person who started it cancelled the invitation.' },
};

export function SessionStatus({ status, invalid }: { status?: Status; invalid?: boolean }) {
  const c = invalid ? { title: 'We can’t find this photobooth', body: 'The invitation link is invalid or incomplete. Ask your person to send it again.' } : COPY[status!];
  return (
    <div className="mx-auto max-w-xl pt-16 text-center" role="status">
      <h1 className="h-display text-5xl sm:text-6xl">{c.title}</h1>
      <p className="mx-auto mt-5 max-w-md text-lg text-mute">{c.body}</p>
      <Link href="/" className="btn-primary mt-8">Start a new photobooth</Link>
    </div>
  );
}
