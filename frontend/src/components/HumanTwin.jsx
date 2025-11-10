import React, { useMemo, useState } from 'react';

/**
 * HumanTwin renders a minimal SVG body silhouette with five zones:
 * heart, lungs, joints, gut, brain. Colors/animations are driven by props.metrics.
 */
export default function HumanTwin({ metrics = {}, onZoneSelect }) {
  const [hoveredZone, setHoveredZone] = useState(null);

  // Normalize and map metric values [0..1] to colors and effects
  const {
    heartIntensity,
    stressLevel,
    sleepQuality,
    inflammationLevel,
    energyLevel,
  } = useMemo(() => {
    const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
    const heartRate = typeof metrics.heart_rate === 'number' ? metrics.heart_rate : 70;
    // Heart intensity from 60-120 bpm mapped to [0..1]
    const heartIntensity = clamp((heartRate - 60) / (120 - 60));
    return {
      heartIntensity,
      stressLevel: clamp(metrics.stress ?? 0.3),
      sleepQuality: clamp(metrics.sleep_quality ?? 0.7),
      inflammationLevel: clamp(metrics.inflammation ?? 0.2),
      energyLevel: clamp(metrics.energy ?? 0.6),
    };
  }, [metrics]);

  // Utility to interpolate between two colors
  const lerpColor = (c1, c2, t) => {
    const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
    const [r1, g1, b1] = p(c1);
    const [r2, g2, b2] = p(c2);
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);
    const toHex = (n) => n.toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  };

  // Zone color logic (increase contrast for clearer feedback)
  const brainColor = lerpColor('#9ab0ff', '#1e3a8a', stressLevel); // stress -> deeper blue
  const heartColor = lerpColor('#ffb3c1', '#e11d48', heartIntensity); // high bpm -> stronger pink/red
  const lungsColor = lerpColor('#a7f3d0', '#065f46', 1 - stressLevel); // calmer when less stress
  const gutColor = lerpColor('#fed7aa', '#c2410c', 1 - sleepQuality); // worse sleep -> deeper orange
  const jointsColor = lerpColor('#f9a8d4', '#a21caf', inflammationLevel); // inflammation -> magenta

  const zoneMeta = {
    brain: { label: 'Brain', color: brainColor, cx: 150, cy: 65, r: 20, metricKey: 'stress' },
    heart: { label: 'Heart', color: heartColor, cx: 150, cy: 150, r: 16, metricKey: 'heart_rate' },
    lungs: { label: 'Lungs', color: lungsColor, cx: 150, cy: 120, r: 28, metricKey: 'stress' },
    gut: { label: 'Gut', color: gutColor, cx: 150, cy: 200, r: 24, metricKey: 'sleep_quality' },
    joints: { label: 'Joints', color: jointsColor, cx: 150, cy: 250, r: 22, metricKey: 'inflammation' },
  };

  const pulseScale = 1 + heartIntensity * 0.15;
  const breatheOffset = 2 + (1 - stressLevel) * 3; // calmer -> larger, slower breath

  return (
    <div className="human-twin" role="img" aria-label="Human digital twin visualization">
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 300 500"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Body silhouette */}
        <defs>
          <radialGradient id="bodyGlow" cx="50%" cy="35%" r="60%">
            <stop offset="0%" stopColor="#b3c7ff" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#b3c7ff" stopOpacity="0" />
          </radialGradient>
          <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g>
          {/* Glow */}
          <ellipse cx="150" cy="210" rx="110" ry="170" fill="url(#bodyGlow)"></ellipse>
          {/* Silhouette */}
          <path
            d="
              M150 20
              C 130 20, 115 40, 115 60
              C 115 80, 130 95, 150 95
              C 170 95, 185 80, 185 60
              C 185 40, 170 20, 150 20
              Z
            "
            fill="#e7ecff"
          />
          <path
            d="
              M150 95
              C 120 110, 95 145, 95 185
              L 95 320
              C 95 360, 115 390, 150 390
              C 185 390, 205 360, 205 320
              L 205 185
              C 205 145, 180 110, 150 95
              Z
            "
            fill="#eef2ff"
            stroke="#cbd5ff"
            strokeWidth="2"
          />
        </g>

        {/* Lungs - breathing animation */}
        <g
          className={`zone zone-lungs ${hoveredZone === 'lungs' ? 'is-hovered' : ''}`}
          onMouseEnter={() => setHoveredZone('lungs')}
          onMouseLeave={() => setHoveredZone(null)}
          onClick={() => onZoneSelect?.('lungs')}
        >
          {/* Lungs halo (stronger at lower stress) */}
          <ellipse
            cx={zoneMeta.lungs.cx}
            cy={zoneMeta.lungs.cy}
            rx={zoneMeta.lungs.r + 18}
            ry={zoneMeta.lungs.r + 8}
            fill={lungsColor}
            opacity={0.15 + (1 - stressLevel) * 0.25}
            filter="url(#softGlow)"
          >
            <animateTransform
              attributeName="transform"
              type="scale"
              dur={`${2.4 + (1 - stressLevel) * 1.2}s`}
              values="1;1.06;1"
              repeatCount="indefinite"
            />
          </ellipse>
          <ellipse
            cx={zoneMeta.lungs.cx - 14}
            cy={zoneMeta.lungs.cy}
            rx={zoneMeta.lungs.r - 8}
            ry={zoneMeta.lungs.r - 4}
            fill={lungsColor}
            opacity="0.6"
          >
            <animate
              attributeName="ry"
              dur={`${2 + (1 - stressLevel) * 1.2}s`}
              values={`${zoneMeta.lungs.r - 8};${zoneMeta.lungs.r - 4 + breatheOffset};${zoneMeta.lungs.r - 8}`}
              repeatCount="indefinite"
            />
          </ellipse>
          <ellipse
            cx={zoneMeta.lungs.cx + 14}
            cy={zoneMeta.lungs.cy}
            rx={zoneMeta.lungs.r - 8}
            ry={zoneMeta.lungs.r - 4}
            fill={lungsColor}
            opacity="0.6"
          >
            <animate
              attributeName="ry"
              dur={`${2 + (1 - stressLevel) * 1.2}s`}
              values={`${zoneMeta.lungs.r - 8};${zoneMeta.lungs.r - 4 + breatheOffset};${zoneMeta.lungs.r - 8}`}
              repeatCount="indefinite"
            />
          </ellipse>
        </g>

        {/* Heart - pulse */}
        <g
          className={`zone zone-heart ${hoveredZone === 'heart' ? 'is-hovered' : ''}`}
          onMouseEnter={() => setHoveredZone('heart')}
          onMouseLeave={() => setHoveredZone(null)}
          onClick={() => onZoneSelect?.('heart')}
        >
          {/* Heart halo (scaled by heart intensity) */}
          <circle
            cx={zoneMeta.heart.cx}
            cy={zoneMeta.heart.cy}
            r={zoneMeta.heart.r + 18}
            fill={heartColor}
            opacity={0.18 + heartIntensity * 0.3}
            filter="url(#softGlow)"
          >
            <animateTransform
              attributeName="transform"
              type="scale"
              dur={`${0.9 - heartIntensity * 0.25}s`}
              values="1;1.1;1"
              repeatCount="indefinite"
            />
          </circle>
          <circle
            cx={zoneMeta.heart.cx}
            cy={zoneMeta.heart.cy}
            r={zoneMeta.heart.r}
            fill={heartColor}
          >
            <animateTransform
              attributeName="transform"
              type="scale"
              dur={`${0.8 - heartIntensity * 0.3}s`}
              values={`1;${pulseScale};1`}
              additive="sum"
              repeatCount="indefinite"
            />
          </circle>
        </g>

        {/* Brain */}
        <g
          className={`zone zone-brain ${hoveredZone === 'brain' ? 'is-hovered' : ''}`}
          onMouseEnter={() => setHoveredZone('brain')}
          onMouseLeave={() => setHoveredZone(null)}
          onClick={() => onZoneSelect?.('brain')}
        >
          {/* Brain halo (stronger with stress) */}
          <ellipse
            cx={zoneMeta.brain.cx}
            cy={zoneMeta.brain.cy}
            rx={zoneMeta.brain.r + 24}
            ry={zoneMeta.brain.r + 12}
            fill={brainColor}
            opacity={0.15 + stressLevel * 0.25}
            filter="url(#softGlow)"
          />
          <ellipse
            cx={zoneMeta.brain.cx}
            cy={zoneMeta.brain.cy}
            rx={zoneMeta.brain.r + 12}
            ry={zoneMeta.brain.r}
            fill={brainColor}
            opacity="0.85"
          />
        </g>

        {/* Gut */}
        <g
          className={`zone zone-gut ${hoveredZone === 'gut' ? 'is-hovered' : ''}`}
          onMouseEnter={() => setHoveredZone('gut')}
          onMouseLeave={() => setHoveredZone(null)}
          onClick={() => onZoneSelect?.('gut')}
        >
          {/* Gut halo (stronger as sleep quality worsens) */}
          <circle
            cx={zoneMeta.gut.cx}
            cy={zoneMeta.gut.cy}
            r={zoneMeta.gut.r + 20}
            fill={gutColor}
            opacity={0.15 + (1 - sleepQuality) * 0.3}
            filter="url(#softGlow)"
          />
          <circle
            cx={zoneMeta.gut.cx}
            cy={zoneMeta.gut.cy}
            r={zoneMeta.gut.r}
            fill={gutColor}
            opacity="0.85"
          />
        </g>

        {/* Joints (knees) */}
        <g
          className={`zone zone-joints ${hoveredZone === 'joints' ? 'is-hovered' : ''}`}
          onMouseEnter={() => setHoveredZone('joints')}
          onMouseLeave={() => setHoveredZone(null)}
          onClick={() => onZoneSelect?.('joints')}
        >
          {/* Joints halos (stronger with inflammation) */}
          <circle cx="120" cy={zoneMeta.joints.cy + 60} r="18" fill={jointsColor} opacity={0.18 + inflammationLevel * 0.25} filter="url(#softGlow)">
            <animate attributeName="r" dur={`${1.8 - inflammationLevel * 0.6}s`} values="18;22;18" repeatCount="indefinite" />
          </circle>
          <circle cx="120" cy={zoneMeta.joints.cy + 60} r="10" fill={jointsColor} />
          <circle cx="180" cy={zoneMeta.joints.cy + 60} r="18" fill={jointsColor} opacity={0.18 + inflammationLevel * 0.25} filter="url(#softGlow)">
            <animate attributeName="r" dur={`${1.8 - inflammationLevel * 0.6}s`} values="18;22;18" repeatCount="indefinite" />
          </circle>
          <circle cx="180" cy={zoneMeta.joints.cy + 60} r="10" fill={jointsColor} />
        </g>
      </svg>
    </div>
  );
}


