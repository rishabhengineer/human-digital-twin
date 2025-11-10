import { useEffect, useMemo, useState } from 'react';
import './App.css';
import HumanTwin from './components/HumanTwin.jsx';
import MetricCard from './components/MetricCard.jsx';
import mockMetrics from './data/mockMetrics.json';

function App() {
  const [metrics, setMetrics] = useState(mockMetrics);
  const [selectedZone, setSelectedZone] = useState(null);
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics((m) => {
        const jitter = (v, amt = 0.03) => {
          const nv = v + (Math.random() * 2 - 1) * amt;
          return Math.max(0, Math.min(1, nv));
        };
        const heart = Math.max(55, Math.min(120, (m.heart_rate ?? 80) + (Math.random() * 8 - 4)));
        return {
          heart_rate: heart,
          stress: jitter(m.stress ?? 0.4),
          sleep_quality: jitter(m.sleep_quality ?? 0.7),
          inflammation: jitter(m.inflammation ?? 0.3),
          energy: jitter(m.energy ?? 0.8),
        };
      });
    }, 1600);
    return () => clearInterval(interval);
  }, []);

  const themeClass = useMemo(() => (theme === 'dark' ? 'theme-dark' : 'theme-light'), [theme]);

  return (
    <div className={`app-root ${themeClass}`}>
      <header className="app-header">
        <div className="brand">
          <span className="dot" />
          Human Digital Twin
        </div>
        <div className="header-actions">
          <button
            className="ghost-btn"
            aria-label="Toggle theme"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          >
            {theme === 'light' ? 'Dark' : 'Light'} Mode
          </button>
        </div>
      </header>

      <main className="dashboard">
        <section className="twin-panel">
          <HumanTwin metrics={metrics} onZoneSelect={setSelectedZone} />
        </section>
        <section className="metrics-panel">
          <div className="metrics-grid">
            <MetricCard label="Heart Rate" value={metrics.heart_rate} format="number" hint="bpm" />
            <MetricCard label="Stress" value={metrics.stress} format="percent" />
            <MetricCard label="Sleep Quality" value={metrics.sleep_quality} format="percent" />
            <MetricCard label="Inflammation" value={metrics.inflammation} format="percent" />
            <MetricCard label="Energy" value={metrics.energy} format="percent" />
          </div>
          {selectedZone ? (
            <div className="zone-tooltip">
              <div className="zone-title">{selectedZone.toUpperCase()}</div>
              <div className="zone-desc">
                {selectedZone === 'heart' && 'Pulse strength reflects heart rate.'}
                {selectedZone === 'lungs' && 'Breathing animation varies with stress.'}
                {selectedZone === 'brain' && 'Color intensity correlates with stress.'}
                {selectedZone === 'gut' && 'Color warmth inversely relates to sleep quality.'}
                {selectedZone === 'joints' && 'Magenta intensity shows inflammation level.'}
              </div>
              <button className="ghost-btn small" onClick={() => setSelectedZone(null)}>
                Close
              </button>
            </div>
          ) : null}
        </section>
      </main>

      <footer className="app-footer">
        <span>Prototype • Loads fast • Smooth animations</span>
      </footer>
    </div>
  );
}

export default App
