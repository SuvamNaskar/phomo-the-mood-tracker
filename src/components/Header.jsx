import { useEffect, useState } from 'react';

export default function Header({ latestMood }) {
  const [clock, setClock] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setClock(new Date()), 1000 * 60);
    return () => clearInterval(interval);
  }, []);

  const formattedTime = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(clock);

  return (
    <header className="mood-header">
      <div>
        <p className="mood-header__date">{formattedTime}</p>
        <h1 className="mood-header__title">
          phomo
          <span className="mood-header__spark">✦</span>
        </h1>
      </div>
      {latestMood ? (
        <div className="mood-header__status">
          <span className="mood-header__emoji" aria-hidden>
            {latestMood.moodEmoji}
          </span>
          <div>
            <p className="mood-header__status-label">Latest vibe</p>
            <p className="mood-header__status-value">{latestMood.moodLabel}</p>
          </div>
        </div>
      ) : (
        <div className="mood-header__status">
          <span className="mood-header__emoji" aria-hidden>
            🌟
          </span>
          <div>
            <p className="mood-header__status-label">Welcome</p>
            <p className="mood-header__status-value">Log your first vibe</p>
          </div>
        </div>
      )}
    </header>
  );
}


