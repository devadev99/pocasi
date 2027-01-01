import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Droplets, Clock } from 'lucide-react';
import type { UnitPreferences, WeatherForecast } from '../types/weather';
import {
  findCurrentHourIndex,
  formatDateShort,
  formatHour,
  formatPrecipMm,
  formatTemp,
  formatWind,
  getDayName,
  getShortWeekday,
  windUnitLabel,
} from '../utils/format';
import { WeatherIcon } from './WeatherIcon';
import { TemperatureChart } from './TemperatureChart';

interface HourlyForecastProps {
  forecast: WeatherForecast;
  units: UnitPreferences;
}

export function HourlyForecast({ forecast, units }: HourlyForecastProps) {
  const hourly = forecast.hourly;
  const daily = forecast.daily;
  const stripRef = useRef<HTMLDivElement>(null);
  const [selectedChartDay, setSelectedChartDay] = useState(0);

  const locationKey = `${daily.time[0]}-${forecast.longitude.toFixed(3)}`;
  useEffect(() => {
    setSelectedChartDay(0);
  }, [locationKey]);

  const currentIdx = useMemo(
    () => findCurrentHourIndex(hourly.time, forecast.current.time),
    [hourly.time, forecast.current.time],
  );

  const hourIndices = useMemo(() => {
    const list: number[] = [];
    for (let i = currentIdx; i < currentIdx + 48 && i < hourly.time.length; i++) {
      list.push(i);
    }
    return list;
  }, [currentIdx, hourly.time.length]);

  const chartSlice = useMemo(() => {
    const dateStr = daily.time[selectedChartDay] ?? daily.time[0];
    const found = hourly.time.findIndex((t) => t.startsWith(dateStr));
    const start = found >= 0 ? found : selectedChartDay * 24;
    const indices: number[] = [];
    for (let i = start; i < start + 24 && i < hourly.time.length; i++) {
      indices.push(i);
    }
    return {
      dateStr,
      times: indices.map((i) => hourly.time[i]),
      temperaturesC: indices.map((i) => hourly.temperature_2m[i]),
      apparentC: indices.map((i) => hourly.apparent_temperature[i]),
      weatherCodes: indices.map((i) => hourly.weather_code[i]),
      isDayFlags: indices.map((i) => hourly.is_day[i]),
      precipProbability: indices.map((i) => hourly.precipitation_probability[i]),
      precipMm: indices.map((i) => hourly.precipitation[i]),
    };
  }, [daily.time, selectedChartDay, hourly]);

  const scrollStrip = (direction: -1 | 1) => {
    stripRef.current?.scrollBy({ left: direction * 380, behavior: 'smooth' });
  };

  const shortDayLabel = (iso: string): string => {
    const datePart = iso.slice(0, 10);
    const dayIdx = daily.time.indexOf(datePart);
    if (dayIdx === 0) return 'Dnes';
    if (dayIdx === 1) return 'Zítra';
    if (dayIdx > 1) return getShortWeekday(datePart).toLowerCase();
    return getShortWeekday(iso).toLowerCase();
  };

  const selectedMin = chartSlice.temperaturesC.length
    ? Math.min(...chartSlice.temperaturesC)
    : 0;
  const selectedMax = chartSlice.temperaturesC.length
    ? Math.max(...chartSlice.temperaturesC)
    : 0;

  return (
    <section aria-labelledby="hourly-heading" className="glass-card rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="hourly-heading"
            className="font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-white"
          >
            Hodinová předpověď
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
            Příštích 48 hodin • místní čas • vítr v {windUnitLabel(units.wind)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollStrip(-1)}
            aria-label="Posunout hodinový přehled doleva"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/70 text-slate-600 transition hover:border-sky-300 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => scrollStrip(1)}
            aria-label="Posunout hodinový přehled doprava"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/70 text-slate-600 transition hover:border-sky-300 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div
        ref={stripRef}
        className="thin-scrollbar mt-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-3"
        role="list"
        aria-label="Předpověď po hodinách na 48 hodin"
      >
        {hourIndices.map((i) => {
          const t = hourly.time[i];
          const isCurrentHour = i === currentIdx;
          return (
            <article
              key={t}
              role="listitem"
              className={`flex min-w-[86px] snap-start flex-col items-center rounded-2xl border p-3 text-center transition ${
                isCurrentHour
                  ? 'border-sky-400/70 bg-sky-500/12 shadow-md shadow-sky-500/10 dark:bg-sky-400/12'
                  : 'border-slate-200/70 bg-white/50 hover:bg-white/85 dark:border-slate-700/50 dark:bg-slate-800/40 dark:hover:bg-slate-800/70'
              }`}
            >
              <span
                className={`font-display text-sm font-bold ${
                  isCurrentHour
                    ? 'text-sky-600 dark:text-sky-300'
                    : 'text-slate-800 dark:text-slate-100'
                }`}
              >
                {isCurrentHour ? 'Teď' : formatHour(t)}
              </span>
              <span className="mt-0.5 text-[10px] font-medium text-slate-400 dark:text-slate-500">
                {isCurrentHour ? formatHour(t) : shortDayLabel(t)}
              </span>
              <div className="my-2.5">
                <WeatherIcon
                  code={hourly.weather_code[i]}
                  isDay={hourly.is_day[i] === 1}
                  size={30}
                />
              </div>
              <div className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {formatTemp(hourly.temperature_2m[i], units.temperature)}
              </div>
              <div
                className={`mt-2 inline-flex items-center gap-1 text-xs ${
                  hourly.precipitation_probability[i] >= 20
                    ? 'font-semibold text-sky-600 dark:text-sky-300'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
                title={`Pravděpodobnost srážek: ${hourly.precipitation_probability[i]} %, úhrn ${formatPrecipMm(hourly.precipitation[i])}`}
              >
                <Droplets size={12} />
                {Math.round(hourly.precipitation_probability[i])} %
              </div>
              <div className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {formatWind(hourly.wind_speed_10m[i], units.wind)}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-5 border-t border-slate-200/60 pt-5 dark:border-slate-700/50">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 sm:text-lg dark:text-white">
              <Clock size={17} className="text-amber-500" />
              Graf průběhu teploty a srážek
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {getDayName(chartSlice.dateStr, selectedChartDay)} •{' '}
              {formatDateShort(chartSlice.dateStr)} • min {formatTemp(selectedMin, units.temperature)} / max{' '}
              {formatTemp(selectedMax, units.temperature)}
            </p>
          </div>
        </div>

        <div
          className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-1"
          role="group"
          aria-label="Vyberte den pro graf"
        >
          {daily.time.map((dateIso, dayIndex) => {
            const isActive = dayIndex === selectedChartDay;
            const label =
              dayIndex === 0 || dayIndex === 1
                ? getDayName(dateIso, dayIndex)
                : `${getShortWeekday(dateIso).toLowerCase()} ${formatDateShort(dateIso)}`;
            return (
              <button
                key={dateIso}
                type="button"
                onClick={() => setSelectedChartDay(dayIndex)}
                aria-pressed={isActive}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-sky-500 text-white shadow-md shadow-sky-500/25'
                    : 'bg-slate-100/90 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="mt-3">
          <TemperatureChart
            times={chartSlice.times}
            temperaturesC={chartSlice.temperaturesC}
            apparentC={chartSlice.apparentC}
            weatherCodes={chartSlice.weatherCodes}
            isDayFlags={chartSlice.isDayFlags}
            precipProbability={chartSlice.precipProbability}
            precipMm={chartSlice.precipMm}
            units={units}
          />
        </div>
      </div>
    </section>
  );
}
