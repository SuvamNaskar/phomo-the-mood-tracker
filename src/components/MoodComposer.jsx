import { useMemo, useState } from 'react';

const MAX_NOTE_LENGTH = 280;

export default function MoodComposer({
  moodPresets,
  defaultActivities,
  onCreate,
}) {
  const [selectedMood, setSelectedMood] = useState(moodPresets[2]);
  const [energy, setEnergy] = useState(50);
  const [activities, setActivities] = useState([]);
  const [customBank, setCustomBank] = useState([]);
  const [customActivity, setCustomActivity] = useState('');
  const [note, setNote] = useState('');

  const allActivities = useMemo(() => {
    const merged = Array.from(
      new Set([...defaultActivities, ...customBank].map((item) => item.trim()))
    ).filter(Boolean);
    return merged.slice(0, 24);
  }, [defaultActivities, customBank]);

  const handleActivityToggle = (activity) => {
    setActivities((prev) =>
      prev.includes(activity)
        ? prev.filter((item) => item !== activity)
        : [...prev, activity]
    );
  };

  const handleAddCustomActivity = () => {
    const trimmed = customActivity.trim();
    if (!trimmed) return;
    setCustomBank((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    setActivities((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    setCustomActivity('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onCreate({
      moodScore: selectedMood.value,
      moodLabel: selectedMood.label,
      moodEmoji: selectedMood.emoji,
      energy,
      activities,
      note,
      color: selectedMood.color,
    });
    setNote('');
    setActivities([]);
    setEnergy(50);
    setSelectedMood(moodPresets[2]);
  };

  return (
    <section className="card mood-composer">
      <div className="card__heading">
        <div>
          <h2>Log your vibe</h2>
          <p>Capture the mood moment in seconds.</p>
        </div>
        <span className="badge badge--pulse">New</span>
      </div>

      <form className="mood-composer__form" onSubmit={handleSubmit}>
        <div className="mood-composer__row">
          <p className="input-label">Mood</p>
          <div className="mood-preset-list">
            {moodPresets.map((preset) => (
              <button
                key={preset.value}
                type="button"
                className={`mood-preset ${
                  preset.value === selectedMood.value ? 'mood-preset--active' : ''
                }`}
                style={{
                  '--preset-color': preset.color,
                }}
                onClick={() => setSelectedMood(preset)}
              >
                <span aria-hidden>{preset.emoji}</span>
                <span>{preset.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mood-composer__row">
          <label className="input-label" htmlFor="energy-slider">
            Energy <span>{energy}</span>
          </label>
          <input
            id="energy-slider"
            type="range"
            min="10"
            max="100"
            step="10"
            value={energy}
            onChange={(event) => setEnergy(Number(event.target.value))}
          />
          <div className="mood-composer__range-labels">
            <span>Lowkey</span>
            <span>Thriving</span>
          </div>
        </div>

        <div className="mood-composer__row">
          <p className="input-label">Activities</p>
          <div className="chip-list">
            {allActivities.map((activity) => (
              <button
                key={activity}
                type="button"
                className={`chip ${activities.includes(activity) ? 'chip--active' : ''}`}
                onClick={() => handleActivityToggle(activity)}
              >
                #{activity}
              </button>
            ))}
          </div>
          <div className="chip-add">
            <input
              type="text"
              value={customActivity}
              placeholder="Add your own vibe"
              onChange={(event) => setCustomActivity(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handleAddCustomActivity();
                }
              }}
            />
            <button type="button" className="btn-secondary" onClick={handleAddCustomActivity}>
              Add
            </button>
          </div>
        </div>

        <div className="mood-composer__row">
          <label className="input-label" htmlFor="note">
            Notes <span>{note.length}/{MAX_NOTE_LENGTH}</span>
          </label>
          <textarea
            id="note"
            maxLength={MAX_NOTE_LENGTH}
            value={note}
            placeholder="Drop the tea, sparks, or chaos from today..."
            onChange={(event) => setNote(event.target.value)}
          />
        </div>

        <div className="mood-composer__row mood-composer__actions">
          <button type="submit" className="btn-primary">
            Save mood
          </button>
        </div>
      </form>
    </section>
  );
}


