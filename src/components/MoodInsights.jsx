const TREND_LABEL = {
  up: { text: 'Vibes rising', emoji: '📈' },
  down: { text: 'Vibes dipping', emoji: '📉' },
  steady: { text: 'Balanced vibes', emoji: '⚖️' },
};

export default function MoodInsights({ stats }) {
  const topActivities = Object.entries(stats.activityHeatmap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const trend = TREND_LABEL[stats.trend] ?? TREND_LABEL.steady;

  return (
    <section className="card mood-insights">
      <div className="card__heading">
        <div>
          <h2>Insights</h2>
          <p>Micro trends to guide your next move.</p>
        </div>
      </div>

      <div className="insights-grid">
        <article className="insight-tile">
          <header>
            <span aria-hidden>🔥</span>
            <p>Streak</p>
          </header>
          <strong>{stats.streak}d</strong>
          <p className="insight-tile__hint">
            Stay consistent by logging once a day.
          </p>
        </article>

        <article className="insight-tile">
          <header>
            <span aria-hidden>🌡️</span>
            <p>Avg mood</p>
          </header>
          <strong>{stats.avgMood}</strong>
          <p className="insight-tile__hint">Based on last 7 days.</p>
        </article>

        <article className="insight-tile">
          <header>
            <span aria-hidden>⚡</span>
            <p>Avg energy</p>
          </header>
          <strong>{stats.avgEnergy}%</strong>
          <div className="energy-meter">
            <div
              className="energy-meter__fill"
              style={{ width: `${stats.avgEnergy}%` }}
            />
          </div>
        </article>

        <article className="insight-tile insight-tile--wide">
          <header>
            <span aria-hidden>{trend.emoji}</span>
            <p>{trend.text}</p>
          </header>
          <p className="insight-tile__hint">
            Compare your last three vibe check-ins.
          </p>
        </article>
      </div>

      <div className="insight-activities">
        <h3>Core memories</h3>
        {topActivities.length === 0 ? (
          <p className="insight-tile__hint">
            Tag activities to uncover your peak combos.
          </p>
        ) : (
          <div className="insight-activities__list">
            {topActivities.map(([activity, count]) => (
              <div key={activity} className="insight-activity">
                <div className="insight-activity__info">
                  <span>#{activity}</span>
                  <span>{count}x</span>
                </div>
                <div className="insight-activity__bar">
                  <div
                    className="insight-activity__fill"
                    style={{ width: `${Math.min(count * 20, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}


