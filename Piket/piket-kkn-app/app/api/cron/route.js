// Dipanggil Vercel Cron tiap 12.00 UTC (19.00 WIB): kirim tugas piket besok.
import schedule from '../../../data/jadwal.json';
import { sendPush } from '../../../lib/push';
import { TASKS, addDays, findByDate, taskOf, todayJakarta } from '../../../lib/schedule';
import { listSubscriptions, removeSubscription } from '../../../lib/store';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ ok: false, error: 'Tidak diizinkan' }, { status: 401 });
  }

  const day = findByDate(schedule, addDays(todayJakarta(), 1));
  if (!day) return Response.json({ ok: true, sent: 0, note: 'Besok tidak ada jadwal' });

  let sent = 0;
  let failed = 0;
  await Promise.all(
    (await listSubscriptions()).map(async ({ name, subscription }) => {
      const key = taskOf(day, name);
      if (!key) return;
      const task = TASKS[key];
      const team = day[key].filter((n) => n !== name);
      try {
        await sendPush(subscription, {
          title: `Besok: ${task.emoji} ${task.label}`,
          body: team.length ? `${name}, kamu bareng ${team.join(', ')}.` : `${name}, ini tugasmu besok.`,
          tag: 'piket',
          url: `/?hari=${day.day}`,
        });
        sent += 1;
      } catch (err) {
        // 404/410 = langganan sudah tidak berlaku.
        if (err.statusCode === 404 || err.statusCode === 410) await removeSubscription(subscription.endpoint);
        else console.error(err);
        failed += 1;
      }
    }),
  );

  return Response.json({ ok: true, sent, failed });
}
