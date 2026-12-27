export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({ vapidPublicKey: process.env.VAPID_PUBLIC_KEY || null });
}
