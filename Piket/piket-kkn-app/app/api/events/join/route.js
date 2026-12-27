import schedule from '../../../../data/jadwal.json';
import { fail, handle } from '../../../../lib/api';
import { getEvent, joinEvent, leaveEvent } from '../../../../lib/events';

async function change(request, action) {
  return handle(async () => {
    const body = await request.json().catch(() => null);
    if (!schedule.names.includes(body?.name)) return fail('Nama tidak dikenal', 400);
    const event = typeof body.id === 'string' && (await getEvent(body.id));
    if (!event) return fail('Agenda tidak ditemukan', 404);
    await action(event.id, body.name);
    return Response.json({ ok: true });
  });
}

export const POST = (request) => change(request, joinEvent);
export const DELETE = (request) => change(request, leaveEvent);
