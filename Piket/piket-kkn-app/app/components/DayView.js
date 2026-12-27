import { TASKS, TASK_KEYS, formatDate, phase } from '../../lib/schedule';

export default function DayView({ schedule, name, today, dayNo, onDayChange }) {
  const total = schedule.days.length;
  const now = today ? phase(schedule, today) : null;
  const fallback = now?.kind === 'during' ? now.today.day : now?.kind === 'after' ? total : 1;
  const current = Math.min(Math.max(dayNo ?? fallback, 1), total);
  const day = schedule.days[current - 1];
  if (!day) return null;
  const isToday = !!today && day.date === today;

  return (
    <>
      <section className="card day-picker">
        <button className="icon-btn" onClick={() => onDayChange(current - 1)} disabled={current <= 1} aria-label="Hari sebelumnya">
          ‹
        </button>
        <div className="day-picker-mid">
          <select value={current} onChange={(e) => onDayChange(Number(e.target.value))} aria-label="Pilih hari">
            {schedule.days.map((d) => (
              <option key={d.day} value={d.day}>Hari {d.day}</option>
            ))}
          </select>
          <p className="muted">
            {day.date ? formatDate(day.date) : ''}
            {isToday ? ' · hari ini' : ''}
          </p>
        </div>
        <button className="icon-btn" onClick={() => onDayChange(current + 1)} disabled={current >= total} aria-label="Hari berikutnya">
          ›
        </button>
      </section>

      {now?.kind === 'during' && !isToday && (
        <button className="link center" onClick={() => onDayChange(now.today.day)}>Balik ke hari ini</button>
      )}

      {TASK_KEYS.map((key) => {
        const task = TASKS[key];
        return (
          <section key={key} className="card group" style={{ borderTopColor: task.color }}>
            <h3 style={{ color: task.ink }}>{task.emoji} {task.label}</h3>
            <div className="people">
              {day[key].map((person) => (
                <span
                  key={person}
                  className={person === name ? 'person me' : 'person'}
                  style={person === name ? { background: task.soft, color: task.ink } : undefined}
                >
                  {person}
                </span>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
