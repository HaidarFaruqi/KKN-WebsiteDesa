import schedule from '../../../data/jadwal.json';
import { fail, handle } from '../../../lib/api';
import { createEvent, deleteEvent, getEvent, listEvents, parseEvent } from '../../../lib/events';

export const dynamic = 'force-dynamic';

export function GET() {
  return handle(async () => Response.json({ events: await listEvents() }));
}

export function POST(request) {
  return handle(async () => {
    const body = await request.json().catch(() => null);
    if (!schedule.names.includes(body?.name)) return fail('Nama tidak dikenal', 400);
    const { event, error } = parseEvent(body);
    if (error) return fail(error, 400);
    await createEvent(body.name, event);
    return Response.json({ ok: true });
  });
}

export function DELETE(request) {
  return handle(async () => {
    const body = await request.json().catch(() => null);
    const event = typeof body?.id === 'string' && (await getEvent(body.id));
    if (!event) return fail('Agenda tidak ditemukan', 404);
    if (event.owner !== body.name) return fail('Hanya pembuatnya yang bisa menghapus', 403);
    await deleteEvent(event.id);
    return Response.json({ ok: true });
  });
}
