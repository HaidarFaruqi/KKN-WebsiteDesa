'use client';

import { useCallback, useEffect, useState } from 'react';
import { EVENT_TYPES } from '../../lib/eventTypes';
import { TASKS, findByDate, formatDate, taskOf } from '../../lib/schedule';
import EventForm from './EventForm';
import { KEYS, load, save } from './storage';

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const monthLabel = (month) =>
  new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month}-01T00:00:00Z`));

function shiftMonth(month, n) {
  const d = new Date(`${month}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 7);
}

/** Sel kalender satu bulan, Senin di kolom pertama. */
function monthCells(month) {
  const first = new Date(`${month}-01T00:00:00Z`);
  const blanks = (first.getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return [...Array(blanks).fill(null), ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)];
}

export default function Agenda({ schedule, name, today }) {
  const [events, setEvents] = useState(null);
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/events', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setEvents(data.events);
      setError('');
      save(KEYS.events, JSON.stringify(data.events));
    } catch {
      setError('Agenda belum bisa diperbarui. Cek koneksi internet kamu.');
    }
  }, []);

  useEffect(() => {
    try {
      const cached = JSON.parse(load(KEYS.events));
      if (Array.isArray(cached)) setEvents(cached);
    } catch {}
    refresh();
    // Supaya agenda dan peserta baru dari teman ikut muncul.
    const timer = setInterval(() => document.visibilityState === 'visible' && refresh(), 30000);
    return () => clearInterval(timer);
  }, [refresh]);

  async function send(url, method, body) {
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...body, name }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Gagal (${res.status})`);
      await refresh();
      return true;
    } catch (err) {
      setError(err instanceof TypeError ? 'Tidak ada koneksi internet.' : err.message);
      return false;
    }
  }

  async function create(form) {
    if (!(await send('/api/events', 'POST', form))) return;
    setSelected(form.date);
    setMonth(form.date.slice(0, 7));
    setAdding(false);
  }

  if (adding) {
    return (
      <>
        {error && <p className="banner">{error}</p>}
        <EventForm date={selected} onSubmit={create} onCancel={() => { setAdding(false); setError(''); }} />
      </>
    );
  }

  const dayEvents = (events ?? []).filter((e) => e.date === selected);
  const piket = findByDate(schedule, selected);
  const task = piket && taskOf(piket, name);

  return (
    <>
      {error && <p className="banner">{error}</p>}

      <section className="card">
        <div className="cal-head">
          <button className="icon-btn" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Bulan sebelumnya">‹</button>
          <h2>{monthLabel(month)}</h2>
          <button className="icon-btn" onClick={() => setMonth(shiftMonth(month, 1))} aria-label="Bulan berikutnya">›</button>
        </div>
        <div className="cal">
          {WEEKDAYS.map((d) => <span key={d} className="cal-weekday">{d}</span>)}
          {monthCells(month).map((date, i) => {
            if (!date) return <span key={`blank-${i}`} />;
            const items = (events ?? []).filter((e) => e.date === date);
            return (
              <button
                key={date}
                className={`cal-day${date === today ? ' today' : ''}${date === selected ? ' selected' : ''}`}
                onClick={() => setSelected(date)}
                aria-label={`${formatDate(date)}, ${items.length} agenda`}
                aria-pressed={date === selected}
              >
                {Number(date.slice(8))}
                <span className="cal-dots">
                  {items.slice(0, 3).map((e) => <i key={e.id} style={{ background: EVENT_TYPES[e.type].color }} />)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="hello">
        <p><b>{formatDate(selected)}</b></p>
        <button className="link" onClick={() => setAdding(true)}>+ Tambah agenda</button>
      </div>
      {task && <p className="hint">Piketmu hari ini: {TASKS[task].emoji} {TASKS[task].label}</p>}

      {events === null && !error && <p className="muted">Memuat agenda…</p>}
      {events && dayEvents.length === 0 && <p className="muted">Belum ada agenda di tanggal ini.</p>}

      {dayEvents.map((event) => {
        const type = EVENT_TYPES[event.type];
        const joined = event.members.includes(name);
        return (
          <section key={event.id} className="card group" style={{ borderTopColor: type.color }}>
            <span className="eyebrow" style={{ color: type.ink }}>{type.emoji} {type.label}</span>
            <h3>{event.title}</h3>
            <p className="muted">
              {event.start ? `${event.start}${event.end ? `–${event.end}` : ''}` : 'Jam belum ditentukan'}
              {event.place ? ` · ${event.place}` : ''}
              {` · dibuat ${event.owner}`}
            </p>
            {event.note && <p className="note">{event.note}</p>}
            <div className="people">
              {event.members.map((m) => (
                <span key={m} className={m === name ? 'person me' : 'person'} style={m === name ? { background: type.soft, color: type.ink } : undefined}>
                  {m}
                </span>
              ))}
              {event.members.length === 0 && <span className="muted">Belum ada peserta</span>}
            </div>
            <div className="btn-row">
              <button
                className={joined ? 'btn' : 'btn primary'}
                onClick={() => send('/api/events/join', joined ? 'DELETE' : 'POST', { id: event.id })}
              >
                {joined ? 'Batal ikut' : 'Ikut'}
              </button>
              {event.owner === name && (
                <button
                  className="btn ghost"
                  onClick={() => window.confirm(`Hapus agenda "${event.title}"?`) && send('/api/events', 'DELETE', { id: event.id })}
                >
                  Hapus
                </button>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}
