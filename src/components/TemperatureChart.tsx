import { useId, useMemo, useRef, useState } from 'react';
import type { UnitPreferences } from '../types/weather';
import {
  convertTemperature,
  formatHour,
  formatNumber,
  formatPrecipMm,
  formatTemp,
  tempSymbol,
} from '../utils/format';
import { WeatherIcon } from './WeatherIcon';

interface TemperatureChartProps {
  times: string[];
  temperaturesC: number[];
  apparentC: number[];
  weatherCodes: number[];
  isDayFlags: number[];
  precipProbability: number[];
  precipMm: number[];
  units: UnitPreferences;
}

const WIDTH = 920;
const HEIGHT = 300;
const PAD = { left: 52, right: 50, top: 34, bottom: 44 };
const PLOT_W = WIDTH - PAD.left - PAD.right;
const PLOT_H = HEIGHT - PAD.top - PAD.bottom;

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  const tension = 0.19;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function TemperatureChart({
  times,
  temperaturesC,
  apparentC,
  weatherCodes,
  isDayFlags,
  precipProbability,
  precipMm,
  units,
}: TemperatureChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const gradientId = useId();

  const n = temperaturesC.length;

  const chart = useMemo(() => {
    const temps = temperaturesC.map((t) => convertTemperature(t, units.temperature));
    const rawMin = Math.min(...temps);
    const rawMax = Math.max(...temps);
    const rawSpan = Math.max(4, rawMax - rawMin);
    const minY = Math.floor((rawMin - rawSpan * 0.2) / 2) * 2;
    const maxY = Math.ceil((rawMax + rawSpan * 0.2) / 2) * 2;
    const safeMaxY = maxY - minY < 4 ? minY + 4 : maxY;

    const xFor = (i: number) =>
      n <= 1 ? PAD.left + PLOT_W / 2 : PAD.left + (i / (n - 1)) * PLOT_W;
    const yFor = (v: number) =>
      PAD.top + (1 - (v - minY) / (safeMaxY - minY)) * PLOT_H;

    const points = temps.map((v, i) => ({ x: xFor(i), y: yFor(v) }));
    const linePath = buildSmoothPath(points);
    const baseline = PAD.top + PLOT_H;
    const areaPath =
      points.length > 1
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${baseline} L ${points[0].x.toFixed(1)} ${baseline} Z`
        : '';

    const ticks = Array.from({ length: 5 }, (_, i) =>
      minY + ((safeMaxY - minY) * i) / 4,
    );

    return { temps, points, linePath, areaPath, ticks, baseline, minY, safeMaxY };
  }, [temperaturesC, units.temperature, n]);

  const updateActiveFromClientX = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg || n === 0) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * WIDTH;
    const ratio = (relX - PAD.left) / PLOT_W;
    const idx = Math.round(ratio * (n - 1));
    setActiveIndex(Math.max(0, Math.min(n - 1, idx)));
  };

  const activePoint = activeIndex !== null ? chart.points[activeIndex] : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1 w-5 rounded-full bg-amber-500" />
            Teplota ({tempSymbol(units.temperature)})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-sky-400/60" />
            Pravděpodobnost srážek (%)
          </span>
        </div>
        <span className="hidden sm:inline">Přejetím myši zobrazíte detail hodiny</span>
      </div>

      <div className="thin-scrollbar overflow-x-auto pb-1">
        <div className="relative min-w-[660px]">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="h-auto w-full select-none touch-pan-y"
            role="img"
            aria-label={`Graf teploty a pravděpodobnosti srážek, rozsah ${formatNumber(Math.min(...chart.temps), 0)} až ${formatNumber(Math.max(...chart.temps), 0)} ${tempSymbol(units.temperature)}`}
            onMouseMove={(e) => updateActiveFromClientX(e.clientX)}
            onMouseLeave={() => setActiveIndex(null)}
            onTouchStart={(e) => {
              if (e.touches[0]) updateActiveFromClientX(e.touches[0].clientX);
            }}
            onTouchMove={(e) => {
              if (e.touches[0]) updateActiveFromClientX(e.touches[0].clientX);
            }}
            onTouchEnd={() => setActiveIndex(null)}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Mřížka a osy */}
            {chart.ticks.map((tick, i) => {
              const y = PAD.top + (1 - (tick - chart.minY) / (chart.safeMaxY - chart.minY)) * PLOT_H;
              return (
                <g key={i}>
                  <line
                    x1={PAD.left}
                    y1={y}
                    x2={WIDTH - PAD.right}
                    y2={y}
                    strokeDasharray={i === 0 ? undefined : '4 5'}
                    className="stroke-slate-200 dark:stroke-slate-700/60"
                    strokeWidth="1"
                  />
                  <text
                    x={PAD.left - 10}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 text-[11px] font-medium dark:fill-slate-400"
                  >
                    {Math.round(tick)}°
                  </text>
                </g>
              );
            })}

            {/* Pravá osa srážek */}
            {[
              { label: '100 %', p: 100 },
              { label: '50 %', p: 50 },
              { label: '0 %', p: 0 },
            ].map((item) => {
              const y = PAD.top + (1 - item.p / 100) * PLOT_H;
              return (
                <text
                  key={item.label}
                  x={WIDTH - PAD.right + 10}
                  y={y + 4}
                  textAnchor="start"
                  className="fill-sky-500/80 text-[11px] font-medium dark:fill-sky-400/80"
                >
                  {item.label}
                </text>
              );
            })}

            {/* Sloupce srážek */}
            {chart.temps.map((_, i) => {
              const prob = Math.max(0, Math.min(100, precipProbability[i] ?? 0));
              const barW = (PLOT_W / Math.max(1, n)) * 0.5;
              const barH = Math.max(prob > 0 ? 3 : 0, (prob / 100) * PLOT_H);
              const x = PAD.left + (i / Math.max(1, n - 1)) * PLOT_W - barW / 2;
              return (
                <rect
                  key={i}
                  x={x}
                  y={chart.baseline - barH}
                  width={barW}
                  height={barH}
                  rx="4"
                  className="fill-sky-400/30 dark:fill-sky-400/25"
                />
              );
            })}

            {/* Plocha a křivka teploty */}
            <path d={chart.areaPath} fill={`url(#${gradientId})`} />
            <path
              d={chart.linePath}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {chart.points.map((pt, i) => (
              <g key={i}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="4"
                  fill="#f59e0b"
                  className="stroke-white dark:stroke-slate-900"
                  strokeWidth="2"
                />
                {i % 3 === 0 && (
                  <text
                    x={pt.x}
                    y={HEIGHT - 15}
                    textAnchor="middle"
                    className="fill-slate-500 text-[11px] font-medium dark:fill-slate-400"
                  >
                    {formatHour(times[i])}
                  </text>
                )}
              </g>
            ))}

            {/* Aktivní bod při hoveru */}
            {activePoint && activeIndex !== null && (
              <g>
                <line
                  x1={activePoint.x}
                  y1={PAD.top}
                  x2={activePoint.x}
                  y2={chart.baseline}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  strokeWidth="1.5"
                  opacity="0.7"
                />
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r="8"
                  fill="#f59e0b"
                  opacity="0.2"
                />
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r="5.5"
                  fill="#f59e0b"
                  className="stroke-white dark:stroke-slate-900"
                  strokeWidth="2.5"
                />
              </g>
            )}
          </svg>

          {activePoint && activeIndex !== null && (
            <div
              className="pointer-events-none absolute top-0 z-10 min-w-[176px] rounded-2xl border border-slate-200/80 bg-white/95 p-3 text-xs shadow-xl backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/95"
              style={{
                left:
                  activePoint.x < WIDTH * 0.22
                    ? '12px'
                    : activePoint.x > WIDTH * 0.78
                      ? undefined
                      : `${(activePoint.x / WIDTH) * 100}%`,
                right:
                  activePoint.x > WIDTH * 0.78 ? '12px' : undefined,
                transform:
                  activePoint.x < WIDTH * 0.22 || activePoint.x > WIDTH * 0.78
                    ? undefined
                    : 'translateX(-50%)',
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {formatHour(times[activeIndex])}
                </span>
                <WeatherIcon
                  code={weatherCodes[activeIndex] ?? 0}
                  isDay={(isDayFlags[activeIndex] ?? 1) === 1}
                  size={24}
                />
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-3">
                <span className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {formatTemp(temperaturesC[activeIndex], units.temperature)}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  pocitová {formatTemp(apparentC[activeIndex] ?? temperaturesC[activeIndex], units.temperature)}
                </span>
              </div>
              <div className="mt-1.5 space-y-0.5 border-t border-slate-100 pt-1.5 text-[11px] text-slate-600 dark:border-slate-800 dark:text-slate-300">
                <div className="flex justify-between gap-3">
                  <span>Srážky:</span>
                  <strong className="font-semibold text-sky-600 dark:text-sky-400">
                    {Math.round(precipProbability[activeIndex] ?? 0)} %
                  </strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span>Úhrn:</span>
                  <span>{formatPrecipMm(precipMm[activeIndex] ?? 0)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
