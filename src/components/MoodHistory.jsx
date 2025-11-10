import { useMemo, useState } from 'react';
import { formatTimestamp } from '../hooks/useMoodDatabase';

const FILTERS = [
  { id: 'all', label: 'All time' },
  { id: 'week', label: '7 days' },
  { id: 'day', label: 'Today' },
];

export default function MoodHistory({ entries, onDelete }) {
  const [activeFilter, setActiveFilter] = useState('week');
  const [search, setSearch] = useState('');

  const filteredEntries = useMemo(() => {
    const now = new Date();
    return entries.filter((entry) => {
      const entryDate = new Date(entry.createdAt);
      const withinRange =
        activeFilter === 'all' ||
        (activeFilter === 'week' &&
          now - entryDate <= 7 * 24 * 60 * 60 * 1000) ||
        (activeFilter === 'day' &&
          now.toDateString() === entryDate.toDateString());

      const matchesSearch =
        !search ||
        entry.activities.some((activity) =>
          activity.toLowerCase().includes(search.toLowerCase())
        ) ||
        entry.note.toLowerCase().includes(search.toLowerCase());

      return withinRange && matchesSearch;
    });
  }, [entries, activeFilter, search]);

  return (
    <section className="card mood-history">
      <div className="card__heading">
        <div>
          <h2>Mood timeline</h2>
          <p>Track the patterns and repeat the wins.</p>
        </div>
        <div className="segment-control">
          {FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className={`segment-control__item ${
                filter.id === activeFilter ? 'segment-control__item--active' : ''
              }`}
              onClick={() => setActiveFilter(filter.id)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mood-history__search">
        <input
          type="search"
          placeholder="Search vibes or activities"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className="mood-history__list">
        {filteredEntries.length === 0 ? (
          <div className="mood-history__empty">
            <p>No vibes logged here yet.</p>
            <span>Start logging to unlock your personal vibe map.</span>
          </div>
        ) : (
          filteredEntries.map((entry) => (
            <article key={entry.id} className="mood-card">
              <div className="mood-card__header">
                <div className="mood-card__identity">
                  <span className="mood-card__emoji" aria-hidden>
                    {entry.moodEmoji}
                  </span>
                  <div>
                    <p className="mood-card__label">{entry.moodLabel}</p>
                    <time className="mood-card__timestamp">
                      {formatTimestamp(entry.createdAt)}
                    </time>
                  </div>
                </div>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => onDelete(entry.id)}
                  aria-label="Delete entry"
                >
                  ✕
                </button>
              </div>
              <div className="mood-card__body">
                <div className="mood-card__meter">
                  <span>Energy</span>
                  <div className="meter">
                    <div
                      className="meter__fill"
                      style={{
                        width: `${entry.energy}%`,
                        background: entry.color,
                      }}
                    />
                  </div>
                </div>
                {entry.activities.length > 0 && (
                  <div className="mood-card__activities">
                    {entry.activities.map((activity) => (
                      <span key={activity} className="mini-chip">
                        #{activity}
                      </span>
                    ))}
                  </div>
                )}
                {entry.note && <p className="mood-card__note">{entry.note}</p>}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}


