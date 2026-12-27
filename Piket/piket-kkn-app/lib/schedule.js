export const TASK_KEYS = ['masak', 'cuci', 'bersih', 'libur'];

export const TASKS = {
  masak: { label: 'Belanja & Masak', short: 'Masak', emoji: '🛒', color: '#EC835A', soft: '#F7D8CB', ink: '#7A3415' },
  cuci: { label: 'Cuci Peralatan Masak', short: 'Cuci alat', emoji: '🍳', color: '#6DA7EC', soft: '#CDE2FB', ink: '#1D4C82' },
  bersih: { label: 'Bersih-bersih Posko', short: 'Bersih posko', emoji: '🧹', color: '#55BF50', soft: '#CAEAC7', ink: '#1F5A1C' },
  libur: { label: 'Libur', short: 'Libur', emoji: '🌴', color: '#A096EB', soft: '#DFDBFD', ink: '#3E3480' },
};

const FORMATS = {
  long: { weekday: 'long', day: 'numeric', month: 'long' },
  short: { weekday: 'short', day: 'numeric', month: 'short' },
  range: { day: 'numeric', month: 'short' },
};

export function taskOf(day, name) {
  return TASK_KEYS.find((key) => day[key].includes(name)) ?? null;
}

/** Tanggal hari ini (YYYY-MM-DD) menurut waktu Jakarta. */
export function todayJakarta(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function addDays(date, n) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function findByDate(schedule, date) {
  return schedule.days.find((day) => day.date === date);
}

export function formatDate(date, style = 'long') {
  return new Intl.DateTimeFormat('id-ID', { ...FORMATS[style], timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

/** Posisi hari ini terhadap periode KKN. */
export function phase(schedule, today) {
  const first = schedule.days[0];
  const last = schedule.days[schedule.days.length - 1];
  if (!first?.date || !last?.date) return { kind: 'nodates' };
  if (today < first.date) {
    const daysLeft = Math.round((Date.parse(first.date) - Date.parse(today)) / 864e5);
    return { kind: 'before', daysLeft, first };
  }
  if (today > last.date) return { kind: 'after', last };
  const day = findByDate(schedule, today);
  return day ? { kind: 'during', today: day } : { kind: 'nodates' };
}

export function isSchedule(value) {
  return (
    !!value &&
    typeof value === 'object' &&
    Array.isArray(value.days) &&
    Array.isArray(value.names) &&
    value.days.every((d) => typeof d.day === 'number' && TASK_KEYS.every((k) => Array.isArray(d[k])))
  );
}
