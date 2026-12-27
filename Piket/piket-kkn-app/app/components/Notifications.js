'use client';

import { useEffect, useState } from 'react';
import { KEYS, isIOS, isStandalone, load, save } from './storage';

function serviceWorkerReady(timeout = 8000) {
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Service worker belum siap. Muat ulang halaman.')), timeout),
    ),
  ]);
}

async function send(url, body, method = 'POST') {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) throw new Error(data.error || `Gagal (${res.status})`);
  return data;
}

function toKey(base64) {
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob(padded.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export default function Notifications({ name }) {
  const [state, setState] = useState('checking');
  const [message, setMessage] = useState(null);
  const [publicKey, setPublicKey] = useState(null);
  const fail = (err, fallback) => setMessage({ text: err instanceof Error ? err.message : fallback, tone: 'err' });

  useEffect(() => {
    fetch('/api/config')
      .then((r) => r.json())
      .then((c) => setPublicKey(c.vapidPublicKey ?? null))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) {
        setState(isIOS() && !isStandalone() ? 'need-install' : 'unsupported');
        return;
      }
      if (Notification.permission === 'denied') {
        setState('denied');
        return;
      }
      try {
        const registration = await serviceWorkerReady();
        const sub = await registration.pushManager.getSubscription();
        if (cancelled) return;
        if (!sub || Notification.permission !== 'granted') {
          setState('off');
          return;
        }
        setState('on');
        // Nama diganti: perbarui langganan di server.
        if (load(KEYS.subName) !== name) {
          await send('/api/subscribe', { name, subscription: sub.toJSON() });
          save(KEYS.subName, name);
        }
      } catch {
        if (!cancelled) setState('off');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [name]);

  async function enable() {
    setMessage(null);
    if (!publicKey) {
      setMessage({ text: 'Server notifikasi belum siap. Coba lagi sebentar lagi.', tone: 'err' });
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      setState(permission === 'denied' ? 'denied' : 'off');
      return;
    }
    setState('busy');
    try {
      const registration = await serviceWorkerReady();
      const options = { userVisibleOnly: true, applicationServerKey: toKey(publicKey) };
      let sub = await registration.pushManager.getSubscription();
      if (!sub) {
        try {
          sub = await registration.pushManager.subscribe(options);
        } catch {
          const old = await registration.pushManager.getSubscription();
          await old?.unsubscribe();
          sub = await registration.pushManager.subscribe(options);
        }
      }
      await send('/api/subscribe', { name, subscription: sub.toJSON() });
      save(KEYS.subName, name);
      setState('on');
      setMessage({ text: 'Pengingat aktif. Coba kirim notif tes.', tone: 'ok' });
    } catch (err) {
      setState('off');
      fail(err, 'Gagal menyalakan pengingat');
    }
  }

  async function test() {
    setMessage(null);
    try {
      const registration = await serviceWorkerReady();
      const sub = await registration.pushManager.getSubscription();
      if (!sub) throw new Error('Langganan tidak ditemukan. Nyalakan ulang pengingat.');
      await send('/api/test-push', { name, subscription: sub.toJSON() });
      setMessage({ text: 'Notif tes dikirim. Cek HP kamu.', tone: 'ok' });
    } catch (err) {
      fail(err, 'Gagal kirim tes');
    }
  }

  async function disable() {
    setMessage(null);
    setState('busy');
    try {
      const registration = await serviceWorkerReady();
      const sub = await registration.pushManager.getSubscription();
      if (sub) {
        await send('/api/subscribe', { endpoint: sub.endpoint }, 'DELETE').catch(() => {});
        await sub.unsubscribe();
      }
      save(KEYS.subName, null);
      setState('off');
    } catch (err) {
      setState('on');
      fail(err, 'Gagal mematikan');
    }
  }

  return (
    <section className="card notify">
      <div className="card-head">
        <span className="card-icon" aria-hidden>🔔</span>
        <div>
          <h2>Pengingat piket</h2>
          <p className="muted">Tiap malam sekitar jam 7 kamu dapat info piket besok.</p>
        </div>
      </div>

      {state === 'checking' && <p className="muted">Memeriksa…</p>}
      {state === 'need-install' && (
        <p className="hint">
          Di iPhone, notifikasi hanya jalan kalau aplikasi ini sudah dipasang di layar utama. Ikuti panduan pasang di
          bawah, lalu buka dari ikonnya.
        </p>
      )}
      {state === 'unsupported' && (
        <p className="hint">
          Browser ini belum mendukung notifikasi. Coba buka pakai Chrome (Android) atau Safari (iPhone).
        </p>
      )}
      {state === 'denied' && (
        <p className="hint">
          Notifikasi diblokir. Buka pengaturan aplikasi atau situs ini di HP, izinkan notifikasi, lalu buka ulang
          aplikasinya.
        </p>
      )}
      {(state === 'off' || state === 'busy') && (
        <button className="btn primary" onClick={enable} disabled={state === 'busy'}>
          {state === 'busy' ? 'Sebentar…' : 'Nyalakan pengingat'}
        </button>
      )}
      {state === 'on' && (
        <>
          <p className="status-on">
            <span className="dot" aria-hidden /> Aktif untuk <b>{name}</b>
          </p>
          <div className="btn-row">
            <button className="btn" onClick={test}>Kirim notif tes</button>
            <button className="btn ghost" onClick={disable}>Matikan</button>
          </div>
        </>
      )}
      {message && <p className={message.tone === 'ok' ? 'msg ok' : 'msg err'}>{message.text}</p>}
    </section>
  );
}
