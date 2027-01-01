import { useMemo } from 'react';
import type { BackgroundMood } from '../types/weather';

interface Palette {
  base: string;
  orb1: string;
  orb2: string;
  orb3: string;
}

const LIGHT_PALETTES: Record<BackgroundMood, Palette> = {
  'clear-day': { base: '#e0f2fe', orb1: '#7dd3fc', orb2: '#fde68a', orb3: '#bae6fd' },
  'clear-night': { base: '#1e293b', orb1: '#6366f1', orb2: '#38bdf8', orb3: '#818cf8' },
  'cloudy-day': { base: '#e2e8f0', orb1: '#94a3b8', orb2: '#7dd3fc', orb3: '#cbd5e1' },
  'cloudy-night': { base: '#1e293b', orb1: '#64748b', orb2: '#475569', orb3: '#64748b' },
  'rain-day': { base: '#dbeafe', orb1: '#60a5fa', orb2: '#94a3b8', orb3: '#93c5fd' },
  'rain-night': { base: '#172554', orb1: '#2563eb', orb2: '#334155', orb3: '#3b82f6' },
  'snow-day': { base: '#f0f9ff', orb1: '#bae6fd', orb2: '#e0e7ff', orb3: '#ffffff' },
  'snow-night': { base: '#1e293b', orb1: '#38bdf8', orb2: '#6366f1', orb3: '#7dd3fc' },
  storm: { base: '#1e1b4b', orb1: '#7c3aed', orb2: '#3b82f6', orb3: '#a855f7' },
  fog: { base: '#e2e8f0', orb1: '#cbd5e1', orb2: '#e2e8f0', orb3: '#94a3b8' },
};

const DARK_PALETTES: Record<BackgroundMood, Palette> = {
  'clear-day': { base: '#0c4a6e', orb1: '#0284c7', orb2: '#f59e0b', orb3: '#2563eb' },
  'clear-night': { base: '#020617', orb1: '#4338ca', orb2: '#0ea5e9', orb3: '#1e3a8a' },
  'cloudy-day': { base: '#1e293b', orb1: '#64748b', orb2: '#0ea5e9', orb3: '#475569' },
  'cloudy-night': { base: '#090d16', orb1: '#334155', orb2: '#1e293b', orb3: '#475569' },
  'rain-day': { base: '#172554', orb1: '#2563eb', orb2: '#475569', orb3: '#0ea5e9' },
  'rain-night': { base: '#0b132b', orb1: '#1d4ed8', orb2: '#1e293b', orb3: '#0284c7' },
  'snow-day': { base: '#1e3a5f', orb1: '#7dd3fc', orb2: '#6366f1', orb3: '#e0f2fe' },
  'snow-night': { base: '#0f172a', orb1: '#0284c7', orb2: '#3730a3', orb3: '#38bdf8' },
  storm: { base: '#0f0a24', orb1: '#6d28d9', orb2: '#1d4ed8', orb3: '#7e22ce' },
  fog: { base: '#1e293b', orb1: '#64748b', orb2: '#94a3b8', orb3: '#475569' },
};

function createSeededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

interface Particle {
  left: string;
  delay: string;
  duration: string;
  size: number;
}

interface DynamicBackgroundProps {
  mood: BackgroundMood;
  isDark: boolean;
}

export function DynamicBackground({ mood, isDark }: DynamicBackgroundProps) {
  const palette = (isDark ? DARK_PALETTES : LIGHT_PALETTES)[mood] ?? LIGHT_PALETTES['clear-day'];

  const particles = useMemo<Particle[]>(() => {
    const random = createSeededRandom(20270101);
    return Array.from({ length: 36 }, () => ({
      left: `${random() * 100}%`,
      delay: `${(-random() * 12).toFixed(2)}s`,
      duration: `${(4 + random() * 6).toFixed(2)}s`,
      size: 2 + Math.round(random() * 3),
    }));
  }, []);

  const isRain = mood.startsWith('rain') || mood === 'storm';
  const isSnow = mood.startsWith('snow');
  const isStars = mood === 'clear-night' || mood === 'cloudy-night';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div
        className="absolute inset-0 transition-colors duration-1000"
        style={{ backgroundColor: palette.base }}
      />
      <div
        className="animate-float-slow absolute -left-32 -top-24 h-[34rem] w-[34rem] rounded-full opacity-40 blur-3xl transition-colors duration-1000 dark:opacity-35"
        style={{ backgroundColor: palette.orb1 }}
      />
      <div
        className="animate-float-slow absolute -right-32 top-1/4 h-[30rem] w-[30rem] rounded-full opacity-40 blur-3xl transition-colors duration-1000 dark:opacity-30"
        style={{ backgroundColor: palette.orb2, animationDelay: '-7s' }}
      />
      <div
        className="animate-float-slow absolute bottom-[-10rem] left-1/3 h-[32rem] w-[32rem] rounded-full opacity-30 blur-3xl transition-colors duration-1000 dark:opacity-25"
        style={{ backgroundColor: palette.orb3, animationDelay: '-14s' }}
      />

      {isStars && (
        <div className="absolute inset-0">
          {particles.slice(0, 28).map((p, i) => (
            <span
              key={i}
              className="star-dot"
              style={{
                left: p.left,
                top: `${(i * 37) % 80}%`,
                width: `${p.size - 1}px`,
                height: `${p.size - 1}px`,
                animationDelay: p.delay,
                animationDuration: `${3 + (i % 4)}s`,
              }}
            />
          ))}
        </div>
      )}

      {isRain &&
        particles.map((p, i) => (
          <span
            key={i}
            className="rain-drop"
            style={{
              left: p.left,
              height: `${45 + p.size * 12}px`,
              animationDelay: p.delay,
              animationDuration: `${1.1 + (i % 5) * 0.22}s`,
            }}
          />
        ))}

      {isSnow &&
        particles.map((p, i) => (
          <span
            key={i}
            className="snow-flake-particle"
            style={{
              left: p.left,
              width: `${p.size + 2}px`,
              height: `${p.size + 2}px`,
              animationDelay: p.delay,
              animationDuration: `${9 + (i % 7) * 1.6}s`,
            }}
          />
        ))}
    </div>
  );
}
