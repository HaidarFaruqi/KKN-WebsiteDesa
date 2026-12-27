'use client';

import { useCallback, useEffect, useState } from 'react';
import { formatDate, isSchedule, todayJakarta } from '../../lib/schedule';
import Agenda from './Agenda';
import DayView from './DayView';
import MySchedule from './MySchedule';
import { KEYS, load, save } from './storage';

const Header = ({ title, range }) => (
  <header className="app-header">
    <h1>{title}</h1>
    <p>{range}</p>
  </header>
);

function NamePicker({ names, current, onPick, onCancel }) {
  return (
    <section className="card">
      <h2>Kamu siapa?</h2>
      <p className="muted">Pilih nama kamu sekali aja. Bisa diganti kapan pun.</p>
      <div className="name-grid">
        {[...names].sort((a, b) => a.localeCompare(b, 'id')).map((n) => (
          <button key={n} className={n === current ? 'name-btn selected' : 'name-btn'} onClick={() => onPick(n)}>
            {n}
          </button>
        ))}
      </div>
      {onCancel && <button className="link" onClick={onCancel}>Batal</button>}
    </section>
  );
}

export default function App({ title }) {
  const [mounted, setMounted] = useState(false);
  const [schedule, setSchedule] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [name, setName] = useState(null);
  const [picking, setPicking] = useState(false);
  const [tab, setTab] = useState('saya');
  const [dayNo, setDayNo] = useState(null);
  const [today, setToday] = useState('');
  const [offline, setOffline] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/schedule', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !isSchedule(data)) throw new Error(data?.error || 'Gagal memuat jadwal');
      setSchedule(data);
      setStatus('ok');
      save(KEYS.schedule, JSON.stringify(data));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat jadwal');
      setStatus((s) => (s === 'ok' ? 'ok' : 'stale'));
    }
  }, []);

  useEffect(() => {
    setToday(todayJakarta());
    const savedName = load(KEYS.name);
    if (savedName) setName(savedName);
    try {
      const cached = JSON.parse(load(KEYS.schedule));
      if (isSchedule(cached)) setSchedule(cached);
    } catch {}
    const linked = Number(new URLSearchParams(window.location.search).get('hari'));
    if (linked > 0) {
      setTab('hari');
      setDayNo(linked);
    }
    setMounted(true);
    refresh();
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});

    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        setToday(todayJakarta());
        refresh();
      }
    };
    const onNetwork = () => {
      setOffline(!navigator.onLine);
      if (navigator.onLine) refresh();
    };
    setOffline(!navigator.onLine);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', onNetwork);
    window.addEventListener('offline', onNetwork);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', onNetwork);
      window.removeEventListener('offline', onNetwork);
    };
  }, [refresh]);

  useEffect(() => {
    if (schedule && name && !schedule.names.includes(name)) {
      setName(null);
      save(KEYS.name, null);
    }
  }, [schedule, name]);

  if (!mounted || (!schedule && status === 'loading')) {
    return (
      <main className="shell center">
        <div className="spinner" aria-label="Memuat" />
      </main>
    );
  }
  if (!schedule) {
    return (
      <main className="shell center">
        <div className="card">
          <h2>Jadwal belum bisa dimuat</h2>
          <p className="muted">{error || 'Cek koneksi internet kamu.'}</p>
          <button className="btn primary" onClick={refresh}>Coba lagi</button>
        </div>
      </main>
    );
  }

  const first = schedule.days[0]?.date;
  const last = schedule.days[schedule.days.length - 1]?.date;
  const range = first && last ? `${formatDate(first, 'range')} – ${formatDate(last, 'range')}` : `${schedule.days.length} hari`;

  if (!name || picking) {
    return (
      <main className="shell">
        <Header title={title} range={range} />
        <NamePicker
          names={schedule.names}
          current={name}
          onPick={(n) => {
            setName(n);
            save(KEYS.name, n);
            setPicking(false);
          }}
          onCancel={name ? () => setPicking(false) : undefined}
        />
      </main>
    );
  }

  return (
    <main className="shell with-nav">
      <Header title={title} range={range} />
      {(offline || status === 'stale') && (
        <p className="banner">Sedang offline. Ini jadwal terakhir yang tersimpan di HP kamu.</p>
      )}
      {tab === 'saya' ? (
        <MySchedule
          schedule={schedule}
          name={name}
          today={today}
          onChangeName={() => setPicking(true)}
          onOpenDay={(n) => {
            setDayNo(n);
            setTab('hari');
            window.scrollTo({ top: 0 });
          }}
        />
      ) : tab === 'agenda' ? (
        <Agenda schedule={schedule} name={name} today={today} />
      ) : (
        <DayView schedule={schedule} name={name} today={today} dayNo={dayNo} onDayChange={setDayNo} />
      )}
      <nav className="tabbar" aria-label="Menu">
        <button className={tab === 'saya' ? 'active' : ''} onClick={() => setTab('saya')}>
          <span aria-hidden>👤</span>Jadwalku
        </button>
        <button className={tab === 'hari' ? 'active' : ''} onClick={() => setTab('hari')}>
          <span aria-hidden>📅</span>Per Hari
        </button>
        <button className={tab === 'agenda' ? 'active' : ''} onClick={() => setTab('agenda')}>
          <span aria-hidden>🗓️</span>Agenda
        </button>
      </nav>
    </main>
  );
}
