// Agenda bersama. Peserta disimpan terpisah (satu entri per orang per agenda)
// supaya dua orang yang bergabung bersamaan tidak saling menimpa.
import { randomUUID } from 'node:crypto';
import { hdel, hget, hkeys, hset, hvals } from './db';
import { EVENT_TYPES } from './eventTypes';

const EVENTS = 'piket:events';
const JOINS = 'piket:joins';

const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(`${v}T00:00:00Z`).toJSON()?.startsWith(v);
const isTime = (v) => v === '' || /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

/** Kembalikan { event } atau { error }. */
export function parseEvent(input) {
  const event = {
    type: text(input?.type, 20),
    title: text(input?.title, 80),
    date: text(input?.date, 10),
    start: text(input?.start, 5),
    end: text(input?.end, 5),
    place: text(input?.place, 80),
    note: text(input?.note, 300),
  };
  if (!Object.hasOwn(EVENT_TYPES, event.type)) return { error: 'Jenis agenda tidak dikenal' };
  if (!event.title) return { error: 'Judul wajib diisi' };
  if (!isDate(event.date)) return { error: 'Tanggal tidak valid' };
  if (!isTime(event.start) || !isTime(event.end)) return { error: 'Jam tidak valid' };
  if (event.end && !event.start) return { error: 'Isi jam mulai dulu' };
  if (event.end && event.end <= event.start) return { error: 'Jam selesai harus setelah jam mulai' };
  return { event };
}

export async function listEvents() {
  const [events, joins] = await Promise.all([hvals(EVENTS), hkeys(JOINS)]);
  const members = {};
  for (const field of joins) {
    const [id, name] = field.split('|');
    (members[id] ??= []).push(name);
  }
  return events
    .map((e) => ({ ...e, members: (members[e.id] ?? []).sort((a, b) => a.localeCompare(b, 'id')) }))
    .sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));
}

export async function createEvent(owner, data) {
  const event = { id: randomUUID(), owner, ...data };
  await hset(EVENTS, event.id, event);
  await joinEvent(event.id, owner);
  return event;
}

export const getEvent = (id) => hget(EVENTS, id);
export const joinEvent = (id, name) => hset(JOINS, `${id}|${name}`, 1);
export const leaveEvent = (id, name) => hdel(JOINS, `${id}|${name}`);

export async function deleteEvent(id) {
  await hdel(EVENTS, id);
  await hdel(JOINS, ...(await hkeys(JOINS)).filter((f) => f.startsWith(`${id}|`)));
}
