import { useEffect, useState } from 'react';
import { Calendar, ChevronDown, Droplets, Wind } from 'lucide-react';
import type { UnitPreferences, WeatherForecast } from '../types/weather';
import { getWeatherLabel } from '../utils/weatherCodes';
import {
  formatDateLong,
  formatDateShort,
  formatTemp,
  formatWind,
  getDayName,
} from '../utils/format';
import { WeatherIcon } from './WeatherIcon';
import { DayDetail } from './DayDetail';

interface DailyForecastProps {
  forecast: WeatherForecast;
  units: UnitPreferences;
}

function tempColor(celsius: number): string {
  if (celsius <= 0) return '#38bdf8';
  if (celsius < 8) return '#2dd4bf';
  if (celsius < 16) return '#34d399';
  if (celsius < 23) return '#fbbf24';
  if (celsius < 30) return '#fb923c';
  return '#f43f5e';
}

export function DailyForecast({ forecast, units }: DailyForecastProps) {
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const daily = forecast.daily;
  const locationKey = `${daily.time[0]}-${forecast.longitude.toFixed(3)}`;

  useEffect(() => {
    setExpandedDay(null);
  }, [locationKey]);

  const count = Math.min(10, daily.time.length);
  const indices = Array.from({ length: count }, (_, i) => i);
  const weekMin = Math.min(...daily.temperature_2m_min.slice(0, count));
  const weekMax = Math.max(...daily.temperature_2m_max.slice(0, count));
  const weekSpan = Math.max(1, weekMax - weekMin);

  const renderRangeBar = (dayIndex: number) => {
    const minC = daily.temperature_2m_min[dayIndex];
    const maxC = daily.temperature_2m_max[dayIndex];
    const leftPercent = ((minC - weekMin) / weekSpan) * 100;
    const widthPercent = Math.max(4, ((maxC - minC) / weekSpan) * 100);

    return (
      <div className="flex w-full items-center gap-2.5">
        <span className="w-9 shrink-0 text-right text-xs font-semibold text-slate-500 sm:text-sm dark:text-slate-400">
          {formatTemp(minC, units.temperature)}
        </span>
        <div
          className="relative h-2 flex-1 overflow-hidden rounded-full bg-slate-200/85 dark:bg-slate-700/70"
          title={`Rozpětí dne od ${formatTemp(minC, units.temperature)} do ${formatTemp(maxC, units.temperature)}`}
        >
          <div
            className="absolute bottom-0 top-0 rounded-full transition-all duration-500"
            style={{
              left: `${leftPercent}%`,
              width: `${Math.min(100 - leftPercent, widthPercent)}%`,
              background: `linear-gradient(90deg, ${tempColor(minC)}, ${tempColor(maxC)})`,
            }}
          />
        </div>
        <span className="w-9 shrink-0 text-right text-xs font-bold text-slate-800 sm:text-sm dark:text-slate-100">
          {formatTemp(maxC, units.temperature)}
        </span>
      </div>
    );
  };

  return (
    <section aria-labelledby="daily-heading" className="glass-card rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="daily-heading"
            className="font-display flex items-center gap-2 text-xl font-bold text-slate-900 sm:text-2xl dark:text-white"
          >
            <Calendar size={22} className="text-sky-500" />
            Předpověď na 10 dní
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
            Kliknutím na libovolný den zobrazíte podrobný rozpis a hodinový průběh
          </p>
        </div>
        {expandedDay !== null && (
          <button
            type="button"
            onClick={() => setExpandedDay(null)}
            className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Sbalit detail
          </button>
        )}
      </div>

      <div className="mt-4 space-y-2.5" role="list">
        {indices.map((dayIndex) => {
          const dateIso = daily.time[dayIndex];
          const isOpen = expandedDay === dayIndex;
          const prob = daily.precipitation_probability_max[dayIndex];
          const dayName = getDayName(dateIso, dayIndex);
          const panelId = `daily-detail-panel-${dayIndex}`;

          return (
            <div
              key={dateIso}
              role="listitem"
              className={`rounded-2xl border transition-all ${
                isOpen
                  ? 'border-sky-400/60 bg-sky-500/6 shadow-lg shadow-sky-500/8 dark:bg-sky-400/6'
                  : 'border-slate-200/70 bg-white/45 hover:border-sky-200 hover:bg-white/85 dark:border-slate-700/50 dark:bg-slate-800/35 dark:hover:border-slate-600 dark:hover:bg-slate-800/65'
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedDay(isOpen ? null : dayIndex)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="w-full rounded-2xl px-3.5 py-3.5 text-left sm:px-5"
              >
                <div className="flex items-center gap-2 sm:gap-4">
                  <div className="flex min-w-0 flex-1 items-center gap-2 sm:w-40 sm:flex-none sm:gap-2.5">
                    <WeatherIcon
                      code={daily.weather_code[dayIndex]}
                      isDay
                      size={28}
                      className="shrink-0 sm:h-8 sm:w-8"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                        {dayName}
                      </div>
                      <div className="truncate text-[11px] text-slate-500 sm:text-xs dark:text-slate-400">
                        {dayIndex <= 1
                          ? formatDateShort(dateIso)
                          : formatDateLong(dateIso)}
                      </div>
                    </div>
                  </div>

                  <div className="hidden min-w-0 flex-1 truncate text-sm text-slate-500 xl:block dark:text-slate-400">
                    {getWeatherLabel(daily.weather_code[dayIndex], true)}
                  </div>

                  <div
                    className={`flex shrink-0 items-center justify-end gap-0.5 text-xs sm:w-14 sm:justify-center sm:gap-1 sm:text-sm ${
                      prob >= 20
                        ? 'font-semibold text-sky-600 dark:text-sky-300'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                    title={`Maximální pravděpodobnost srážek: ${Math.round(prob)} %`}
                  >
                    <Droplets size={13} className="shrink-0" />
                    {Math.round(prob)} %
                  </div>

                  <div
                    className="flex shrink-0 items-center justify-end gap-1 text-xs text-slate-600 sm:w-20 sm:text-sm dark:text-slate-300"
                    title="Maximální rychlost větru během dne"
                  >
                    <Wind size={14} className="hidden shrink-0 text-slate-400 sm:block" />
                    {formatWind(daily.wind_speed_10m_max[dayIndex], units.wind)}
                  </div>

                  <div className="hidden min-w-[130px] flex-1 sm:flex sm:max-w-xs">
                    {renderRangeBar(dayIndex)}
                  </div>

                  <ChevronDown
                    size={20}
                    className={`shrink-0 text-slate-400 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-sky-500' : ''
                    }`}
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-2.5 pl-9 sm:hidden">
                  {renderRangeBar(dayIndex)}
                </div>
              </button>

              {isOpen && (
                <div
                  id={panelId}
                  className="border-t border-slate-200/60 px-3.5 pb-5 pt-4 sm:px-5 dark:border-slate-700/50"
                >
                  <DayDetail
                    forecast={forecast}
                    dayIndex={dayIndex}
                    units={units}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-400 dark:text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Droplets size={13} className="text-sky-400" />
          Pravděpodobnost srážek
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Wind size={13} />
          Maximální rychlost větru ({units.wind === 'ms' ? 'm/s' : 'km/h'})
        </span>
        <span className="ml-auto">
          Rozsah teplot za 10 dní: {formatTemp(weekMin, units.temperature)} až{' '}
          {formatTemp(weekMax, units.temperature)}
        </span>
      </div>
    </section>
  );
}
