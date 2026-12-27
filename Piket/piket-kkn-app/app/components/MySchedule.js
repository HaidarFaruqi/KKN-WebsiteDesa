import { TASKS, TASK_KEYS, addDays, findByDate, formatDate, phase, taskOf } from '../../lib/schedule';
import InstallCard from './InstallCard';
import Notifications from './Notifications';

function TaskCard({ label, day, name, big, onOpen }) {
  const key = taskOf(day, name);
  const task = key ? TASKS[key] : null;
  return (
    <button
      className={big ? 'task-card big' : 'task-card'}
      style={task ? { background: task.soft, borderColor: task.color, color: task.ink } : undefined}
      onClick={() => onOpen(day.day)}
    >
      <span className="eyebrow">
        {label} · Hari {day.day}
        {day.date ? ` · ${formatDate(day.date)}` : ''}
      </span>
      <span className="task-title">{task ? `${task.emoji} ${task.label}` : 'Tidak ada tugas'}</span>
      <span className="task-more">Lihat timnya →</span>
    </button>
  );
}

function Pill({ task }) {
  const { soft, ink, emoji, short } = TASKS[task];
  return (
    <span className="pill" style={{ background: soft, color: ink }}>
      {emoji} {short}
    </span>
  );
}

export default function MySchedule({ schedule, name, today, onChangeName, onOpenDay }) {
  const now = today ? phase(schedule, today) : { kind: 'nodates' };
  const tomorrow = today ? findByDate(schedule, addDays(today, 1)) : undefined;
  const counts = Object.fromEntries(TASK_KEYS.map((k) => [k, schedule.days.filter((d) => taskOf(d, name) === k).length]));

  return (
    <>
      <div className="hello">
        <p>Halo, <b>{name}</b> 👋</p>
        <button className="link" onClick={onChangeName}>Ganti nama</button>
      </div>

      {now.kind === 'during' && <TaskCard label="Hari ini" day={now.today} name={name} big onOpen={onOpenDay} />}
      {now.kind === 'during' && tomorrow && <TaskCard label="Besok" day={tomorrow} name={name} onOpen={onOpenDay} />}
      {now.kind === 'before' && (
        <>
          <section className="card soft">
            <p className="eyebrow">Belum mulai</p>
            <h2>KKN mulai {now.daysLeft === 1 ? 'besok' : `${now.daysLeft} hari lagi`}</h2>
            <p className="muted">{formatDate(now.first.date)}</p>
          </section>
          <TaskCard label="Tugas pertamamu" day={now.first} name={name} onOpen={onOpenDay} />
        </>
      )}
      {now.kind === 'after' && (
        <section className="card soft">
          <h2>KKN sudah selesai 🎉</h2>
          <p className="muted">Makasih udah piket bareng selama {schedule.days.length} hari.</p>
        </section>
      )}

      <Notifications name={name} />
      <InstallCard />

      <section className="card">
        <h2>Jadwal {schedule.days.length} hari</h2>
        <div className="chips">
          {TASK_KEYS.map((k) => (
            <span key={k} className="chip" style={{ background: TASKS[k].soft, color: TASKS[k].ink }}>
              {TASKS[k].emoji} {counts[k]}×
            </span>
          ))}
        </div>
        <ul className="day-list">
          {schedule.days.map((day) => {
            const task = taskOf(day, name);
            const isToday = !!today && day.date === today;
            const isPast = !!today && !!day.date && day.date < today;
            return (
              <li key={day.day}>
                <button
                  className={`day-row${isToday ? ' today' : ''}${isPast ? ' past' : ''}`}
                  onClick={() => onOpenDay(day.day)}
                >
                  <span className="day-no">Hari {day.day}</span>
                  <span className="day-date">{day.date ? formatDate(day.date, 'short') : ''}</span>
                  {task && <Pill task={task} />}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
