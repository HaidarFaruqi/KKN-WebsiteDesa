import schedule from '../../../data/jadwal.json';
import { isValidSubscription } from '../../../lib/push';
import { removeSubscription, saveSubscription } from '../../../lib/store';

const fail = (error, status) => Response.json({ ok: false, error }, { status });

export async function POST(request) {
  const { name, subscription } = await request.json().catch(() => ({}));
  if (!schedule.names.includes(name) || !isValidSubscription(subscription)) return fail('Data tidak valid', 400);
  try {
    await saveSubscription(name, subscription);
  } catch (err) {
    console.error(err);
    return fail('Gagal menyimpan langganan', 500);
  }
  return Response.json({ ok: true });
}

export async function DELETE(request) {
  const { endpoint } = await request.json().catch(() => ({}));
  if (typeof endpoint !== 'string') return fail('Data tidak valid', 400);
  try {
    await removeSubscription(endpoint);
  } catch (err) {
    console.error(err);
    return fail('Gagal menghapus langganan', 500);
  }
  return Response.json({ ok: true });
}
