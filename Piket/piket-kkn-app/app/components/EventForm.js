'use client';

import { useState } from 'react';
import { EVENT_TYPES } from '../../lib/eventTypes';

export default function EventForm({ date, onSubmit, onCancel }) {
  const [form, setForm] = useState({ type: 'survey', title: '', date, start: '', end: '', place: '', note: '' });
  const [busy, setBusy] = useState(false);
  const field = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    await onSubmit(form);
    setBusy(false);
  }

  return (
    <form className="card form" onSubmit={submit}>
      <h2>Agenda baru</h2>
      <label>
        Jenis
        <select {...field('type')}>
          {Object.entries(EVENT_TYPES).map(([key, t]) => (
            <option key={key} value={key}>{t.emoji} {t.label}</option>
          ))}
        </select>
      </label>
      <label>
        Judul
        <input {...field('title')} required maxLength={80} placeholder="Survey lokasi posyandu" />
      </label>
      <label>
        Tanggal
        <input type="date" {...field('date')} required />
      </label>
      <div className="btn-row">
        <label>
          Mulai
          <input type="time" {...field('start')} />
        </label>
        <label>
          Selesai
          <input type="time" {...field('end')} />
        </label>
      </div>
      <label>
        Tempat
        <input {...field('place')} maxLength={80} />
      </label>
      <label>
        Catatan
        <textarea {...field('note')} maxLength={300} rows={3} />
      </label>
      <div className="btn-row">
        <button type="button" className="btn ghost" onClick={onCancel}>Batal</button>
        <button type="submit" className="btn primary" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
      </div>
    </form>
  );
}
