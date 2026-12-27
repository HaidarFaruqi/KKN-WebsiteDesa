import { sendPush } from '../../../lib/push';
import { getSubscription } from '../../../lib/store';

const fail = (error, status) => Response.json({ ok: false, error }, { status });

export async function POST(request) {
  const { subscription } = await request.json().catch(() => ({}));
  try {
    const record = subscription?.endpoint && (await getSubscription(subscription.endpoint));
    if (!record) return fail('Langganan tidak ditemukan. Nyalakan ulang pengingat.', 404);
    await sendPush(record.subscription, {
      title: 'Piket KKN',
      body: `Halo ${record.name}, notifikasi sudah jalan.`,
      tag: 'piket-tes',
    });
  } catch (err) {
    console.error(err);
    return fail('Gagal kirim tes', 500);
  }
  return Response.json({ ok: true });
}
