import './App.css';
import Header from './components/Header';
import MoodComposer from './components/MoodComposer';
import MoodHistory from './components/MoodHistory';
import MoodInsights from './components/MoodInsights';
import { useMoodDatabase } from './hooks/useMoodDatabase';

function App() {
  const {
    entries,
    latestEntry,
    stats,
    addEntry,
    deleteEntry,
    moodPresets,
    defaultActivities,
  } = useMoodDatabase();

  return (
    <div className="app-shell">
      <div className="app-shell__waves" aria-hidden />
      <div className="app-shell__inner">
        <Header latestMood={latestEntry} />
        <main className="layout-grid">
          <div className="layout-grid__col layout-grid__col--primary">
            <MoodComposer
              moodPresets={moodPresets}
              defaultActivities={defaultActivities}
              onCreate={addEntry}
            />
            <MoodHistory entries={entries} onDelete={deleteEntry} />
          </div>
          <div className="layout-grid__col layout-grid__col--secondary">
            <MoodInsights stats={stats} />
            <footer className="app-footer">
              <p>
                Crafted for Gen-Z energy. Keep glowing ✨
              </p>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
