import React from 'react';

export default function MetricCard({ label, value, format = 'number', hint }) {
  const formatted =
    format === 'percent'
      ? `${Math.round((value ?? 0) * 100)}%`
      : typeof value === 'number'
      ? value
      : '—';

  return (
    <div className="metric-card" aria-label={`${label} ${formatted}`}>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{formatted}</div>
      {hint ? <div className="metric-hint">{hint}</div> : null}
    </div>
  );
}


