import type { ComponentType } from 'react';
import {
  Droplets,
  Moon,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
} from 'lucide-react';
import type { DayPartKey, UnitPreferences, WeatherForecast } from '../types/weather';
import { getWeatherLabel } from '../utils/weatherCodes';
import {
  formatDateLong,
  formatHour,
  formatNumber,
  formatPrecipMm,
  formatTemp,
  formatWind,
  getDayName,
  getUvInfo,
  parseLocalISO,
} from '../utils/format';
import { WeatherIcon } from './WeatherIcon';

interface DayDetailProps {
  forecast: WeatherForecast;
  dayIndex: number;
  units: UnitPreferences;
}

interface PartConfig {
  key: DayPartKey;
  label: string;
  range: string;
  hours: number[];
  icon: ComponentType<{ size?: number | string; className?: string }>;
  iconClass: string;
  iconBg: string;
}

const PARTS: PartConfig[] = [
  {
    key: 'morning',
    label: 'Ráno',
    range: '6–12 h',
    hours: [6, 7, 8, 9, 10, 11],
    icon: Sunrise,
    iconClass: 'text-amber-500',
    iconBg: 'bg-amber-500/15',
  },
  {
    key: 'afternoon',
    label: 'Odpoledne',
    range: '12–18 h',
    hours: [12, 13, 14, 15, 16, 17],
    icon: Sun,
    iconClass: 'text-orange-500',
    iconBg: 'bg-orange-500/15',
  },
  {
    key: 'evening',
    label: 'Večer',
    range: '18–24 h',
    hours: [18, 19, 20, 21, 22, 23],
    icon: Sunset,
    iconClass: 'text-indigo-500',
    iconBg: 'bg-indigo-500/15',
  },
  {
    key: 'night',
    label: 'Noc',
    range: '0–6 h',
    hours: [0, 1, 2, 3, 4, 5],
    icon: Moon,
    iconClass: 'text-sky-400',
    iconBg: 'bg-sky-500/15',
  },
];

function average(values: number[]): number {
  if (!values.length) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

export function DayDetail({ forecast, dayIndex, units }: DayDetailProps) {
  const { daily, hourly } = forecast;
  const dateStr = daily.time[dayIndex];

  const dayIndices: number[] = [];
  hourly.time.forEach((t, idx) => {
    if (t.startsWith(dateStr)) dayIndices.push(idx);
  });

  const uvInfo = getUvInfo(daily.uv_index_max[dayIndex] ?? 0);

  const apparentValues = dayIndices.map((i) => hourly.apparent_temperature[i]);
  const minApparent = apparentValues.length ? Math.min(...apparentValues) : 0;
  const maxApparent = apparentValues.length ? Math.max(...apparentValues) : 0;

  return (
    <div className="space-y-5">
      {/* Shrnutí dne */}
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-3.5 dark:border-slate-700/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Wind size={14} className="text-sky-500" />
            Max. nárazy větru
          </div>
          <div className="font-display mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {formatWind(daily.wind_gusts_10m_max[dayIndex], units.wind)}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Max. rychlost větru{' '}
            {formatWind(daily.wind_speed_10m_max[dayIndex], units.wind)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-3.5 dark:border-slate-700/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Droplets size={14} className="text-blue-500" />
            Celkový úhrn srážek
          </div>
          <div className="font-display mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {formatPrecipMm(daily.precipitation_sum[dayIndex])}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Pravděpodobnost až {Math.round(daily.precipitation_probability_max[dayIndex])} %
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-3.5 dark:border-slate-700/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Sun size={14} className="text-amber-500" />
            Maximální UV index
          </div>
          <div className="mt-1 flex items-center gap-2">
            <span className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {formatNumber(daily.uv_index_max[dayIndex], 1)}
            </span>
            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${uvInfo.badgeClass}`}>
              {uvInfo.label}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-3.5 dark:border-slate-700/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Thermometer size={14} className="text-rose-500" />
            Pocitová teplota
          </div>
          <div className="font-display mt-1 text-lg font-bold text-slate-900 dark:text-white">
            {formatTemp(minApparent, units.temperature)} –{' '}
            {formatTemp(maxApparent, units.temperature)}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Rozpětí během dne (24 hodin)
          </p>
        </div>
      </div>

      {/* Rozpis ráno / odpoledne / večer / noc */}
      <div>
        <h4 className="mb-3 text-sm font-bold text-slate-800 dark:text-slate-200">
          Rozpis částí dne
        </h4>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {PARTS.map((part) => {
            const indices = dayIndices.filter((idx) =>
              part.hours.includes(parseLocalISO(hourly.time[idx]).getHours()),
            );
            const repIdx = indices[Math.floor(indices.length / 2)] ?? indices[0] ?? 0;
            const partTemps = indices.map((i) => hourly.temperature_2m[i]);
            const partApparent = indices.map((i) => hourly.apparent_temperature[i]);
            const partWinds = indices.map((i) => hourly.wind_speed_10m[i]);
            const partPrecipMm = indices.reduce(
              (sum, i) => sum + (hourly.precipitation[i] || 0),
              0,
            );
            const partProbMax = indices.length
              ? Math.max(...indices.map((i) => hourly.precipitation_probability[i]))
              : daily.precipitation_probability_max[dayIndex];

            const PartIcon = part.icon;

            return (
              <div
                key={part.key}
                className="rounded-2xl border border-slate-200/70 bg-white/60 p-4 dark:border-slate-700/50 dark:bg-slate-800/45"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-xl ${part.iconBg}`}
                    >
                      <PartIcon size={17} className={part.iconClass} />
                    </span>
                    <div>
                      <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        {part.label}
                      </div>
                      <div className="text-[10px] text-slate-400">{part.range}</div>
                    </div>
                  </div>
                  <WeatherIcon
                    code={hourly.weather_code[repIdx] ?? daily.weather_code[dayIndex]}
                    isDay={(hourly.is_day[repIdx] ?? (part.key === 'night' ? 0 : 1)) === 1}
                    size={32}
                  />
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <span className="font-display text-3xl font-bold text-slate-900 dark:text-white">
                    {formatTemp(average(partTemps), units.temperature)}
                  </span>
                  <span className="text-right text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {part.key === 'night' && !indices.length
                      ? 'Noc'
                      : getWeatherLabel(
                          hourly.weather_code[repIdx] ?? daily.weather_code[dayIndex],
                          (hourly.is_day[repIdx] ?? (part.key === 'night' ? 0 : 1)) === 1,
                        )}
                  </span>
                </div>

                <dl className="mt-3 space-y-1.5 border-t border-slate-200/60 pt-2.5 text-xs dark:border-slate-700/50">
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Pocitová</dt>
                    <dd className="font-semibold text-slate-700 dark:text-slate-200">
                      {formatTemp(average(partApparent), units.temperature)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Srážky</dt>
                    <dd className="font-semibold text-sky-600 dark:text-sky-300">
                      {Math.round(partProbMax)} % ({formatPrecipMm(partPrecipMm)})
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Průměrný vítr</dt>
                    <dd className="font-semibold text-slate-700 dark:text-slate-200">
                      {formatWind(average(partWinds), units.wind)}
                    </dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hodinový průběh konkrétního dne */}
      <div>
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Hodinový průběh • {getDayName(dateStr, dayIndex)} {formatDateLong(dateStr)}
          </h4>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            {dayIndices.length} hodin v místním čase
          </span>
        </div>
        <div className="thin-scrollbar flex gap-2 overflow-x-auto pb-2">
          {dayIndices.map((idx) => {
            const prob = hourly.precipitation_probability[idx];
            return (
              <div
                key={hourly.time[idx]}
                className="flex min-w-[74px] flex-col items-center rounded-xl border border-slate-200/60 bg-white/50 px-2 py-2.5 text-center dark:border-slate-700/50 dark:bg-slate-800/40"
              >
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {formatHour(hourly.time[idx])}
                </span>
                <div className="my-1.5">
                  <WeatherIcon
                    code={hourly.weather_code[idx]}
                    isDay={hourly.is_day[idx] === 1}
                    size={24}
                  />
                </div>
                <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  {formatTemp(hourly.temperature_2m[idx], units.temperature)}
                </span>
                <span
                  className={`mt-1 text-[10px] ${
                    prob >= 20
                      ? 'font-semibold text-sky-600 dark:text-sky-300'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  <Droplets size={10} className="mr-0.5 inline-block align-[-1px]" />
                  {Math.round(prob)} %
                </span>
                <span className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                  {formatWind(hourly.wind_speed_10m[idx], units.wind)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
