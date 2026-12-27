'use client';

import { useEffect, useState } from 'react';
import { KEYS, isIOS, isStandalone, load, save } from './storage';

export default function InstallCard() {
  const [visible, setVisible] = useState(false);
  const [ios, setIos] = useState(false);
  const [prompt, setPrompt] = useState(null);

  useEffect(() => {
    if (isStandalone() || load(KEYS.installDismissed) === '1') return;
    setIos(isIOS());
    setVisible(true);
    const onPrompt = (e) => {
      e.preventDefault();
      setPrompt(e);
    };
    const onInstalled = () => setVisible(false);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (!visible) return null;

  async function install() {
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === 'accepted') setVisible(false);
    setPrompt(null);
  }

  return (
    <section className="card install">
      <div className="card-head">
        <span className="card-icon" aria-hidden>📲</span>
        <div>
          <h2>Pasang di HP</h2>
          <p className="muted">Biar bisa dibuka kayak aplikasi dan dapat notifikasi.</p>
        </div>
      </div>
      {prompt ? (
        <button className="btn primary" onClick={install}>Pasang aplikasi</button>
      ) : ios ? (
        <ol className="steps">
          <li>Buka halaman ini di <b>Safari</b>.</li>
          <li>Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).</li>
          <li>Pilih <b>Tambah ke Layar Utama</b> (Add to Home Screen), lalu <b>Tambah</b>.</li>
          <li>Buka aplikasinya dari ikon di layar utama, lalu nyalakan pengingat.</li>
        </ol>
      ) : (
        <ol className="steps">
          <li>Buka menu browser (<b>⋮</b> di pojok kanan atas Chrome).</li>
          <li>Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</li>
        </ol>
      )}
      <button
        className="link"
        onClick={() => {
          save(KEYS.installDismissed, '1');
          setVisible(false);
        }}
      >
        Nanti aja
      </button>
    </section>
  );
}
