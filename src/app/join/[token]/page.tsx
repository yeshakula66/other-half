import { Room } from '@/components/Room';
export default async function JoinPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <Room token={token} />;
}
