import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Clock,
  Droplets,
  MapPin,
  RefreshCw,
  Star,
  Sunrise,
  Sunset,
  Thermometer,
} from 'lucide-react';
import type {
  LocationInfo,
  UnitPreferences,
  WeatherForecast,
} from '../types/weather';
import { getWeatherInfo } from '../utils/weatherCodes';
import {
  formatHour,
  formatLocalTimeNow,
  formatPrecipMm,
  formatTemp,
} from '../utils/format';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherProps {
  location: LocationInfo;
  forecast: WeatherForecast;
  units: UnitPreferences;
  isFavorite: boolean;
  isRefreshing: boolean;
  isFromCache: boolean;
  savedAt: number | null;
  onToggleFavorite: () => void;
  onRefresh: () => void;
}

export function CurrentWeather({
  location,
  forecast,
  units,
  isFavorite,
  isRefreshing,
  isFromCache,
  savedAt,
  onToggleFavorite,
  onRefresh,
}: CurrentWeatherProps) {
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 15000);
    return () => window.clearInterval(id);
  }, []);

  const current = forecast.current;
  const today = forecast.daily;
  const isDay = current.is_day === 1;
  const info = getWeatherInfo(current.weather_code, isDay);
  const localTime = formatLocalTimeNow(forecast.timezone);
  const updatedTime = savedAt
    ? new Date(savedAt).toLocaleTimeString('cs-CZ', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : formatLocalTimeNow(forecast.timezone);

  const locationMeta = [
    location.admin1 && location.admin1 !== location.name ? location.admin1 : null,
    location.country && location.country !== location.admin1 ? location.country : null,
  ]
    .filter(Boolean)
    .join(' • ');

  return (
    <section
      aria-label={`Aktuální počasí v lokalitě ${location.name}`}
      className="glass-card relative overflow-hidden rounded-3xl p-5 sm:p-7"
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full blur-3xl ${
          isDay
            ? 'bg-amber-400/20 dark:bg-amber-400/10'
            : 'bg-indigo-500/20 dark:bg-indigo-500/15'
        }`}
      />

      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sky-600 dark:text-sky-300">
            <MapPin size={17} className="shrink-0" />
            {location.isCurrentLocation && (
              <span className="rounded-md bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                GPS
              </span>
            )}
            <span className="text-xs font-semibold uppercase tracking-wider">
              Aktuální počasí
            </span>
          </div>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {location.name}
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
            {locationMeta}
            {locationMeta ? ' • ' : ''}
            {Math.round(forecast.elevation)} m n. m.
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-600 sm:text-sm dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Clock size={15} className="text-sky-500" />
              Místní čas <strong className="font-semibold">{localTime}</strong>
              <span className="text-slate-400 dark:text-slate-500">
                ({forecast.timezone_abbreviation})
              </span>
            </span>
            <span className="text-slate-300 dark:text-slate-600">|</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {isFromCache ? 'Data z mezipaměti: ' : 'Aktualizováno: '}
              {updatedTime}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-pressed={isFavorite}
            title={
              isFavorite
                ? 'Odebrat z oblíbených měst'
                : 'Přidat do oblíbených měst'
            }
            className={`inline-flex items-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-semibold transition sm:text-sm ${
              isFavorite
                ? 'border-amber-400/50 bg-amber-400/15 text-amber-700 dark:text-amber-300'
                : 'border-slate-200 bg-white/70 text-slate-600 hover:border-amber-300 hover:text-amber-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:text-amber-300'
            }`}
          >
            <Star
              size={17}
              className={isFavorite ? 'fill-amber-400 text-amber-400' : ''}
            />
            <span className="hidden sm:inline">
              {isFavorite ? 'Oblíbené' : 'Přidat'}
            </span>
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Obnovit předpověď"
            aria-label="Obnovit předpověď"
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white/70 text-slate-600 transition hover:border-sky-300 hover:text-sky-600 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:text-sky-300"
          >
            <RefreshCw
              size={18}
              className={isRefreshing ? 'animate-spin text-sky-500' : ''}
            />
          </button>
        </div>
      </div>

      <div className="relative mt-6 grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
        <div className="flex items-center gap-4 sm:gap-7 lg:col-span-7">
          <div className="flex shrink-0 items-center justify-center rounded-full bg-white/50 p-3 shadow-inner dark:bg-slate-800/50 sm:p-4">
            <WeatherIcon
              code={current.weather_code}
              isDay={isDay}
              size={96}
              withAnimation
              className="h-20 w-20 sm:h-28 sm:w-28"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-start font-display font-bold leading-none tracking-tight text-slate-900 dark:text-white">
              <span className="text-6xl sm:text-7xl lg:text-8xl">
                {formatTemp(current.temperature_2m, units.temperature)}
              </span>
            </div>
            <p className="mt-2 text-lg font-semibold text-slate-800 sm:text-2xl dark:text-slate-100">
              {info.label}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Thermometer size={15} className="text-rose-400" />
                Pocitová teplota{' '}
                <strong className="font-semibold text-slate-700 dark:text-slate-200">
                  {formatTemp(current.apparent_temperature, units.temperature)}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm">
                <ArrowUp size={14} className="text-rose-500" />
                <span>{formatTemp(today.temperature_2m_max[0], units.temperature)}</span>
                <span className="mx-1 text-slate-300 dark:text-slate-600">/</span>
                <ArrowDown size={14} className="text-sky-500" />
                <span>{formatTemp(today.temperature_2m_min[0], units.temperature)}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/60 bg-white/55 p-3.5 dark:border-slate-700/40 dark:bg-slate-800/45">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <ArrowUp size={14} className="text-rose-500" />
              Denní min / max
            </div>
            <div className="font-display mt-1.5 text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
              {formatTemp(today.temperature_2m_min[0], units.temperature)}{' '}
              <span className="text-slate-300 dark:text-slate-600">/</span>{' '}
              {formatTemp(today.temperature_2m_max[0], units.temperature)}
            </div>
          </div>

          <div className="rounded-2xl border border-white/60 bg-white/55 p-3.5 dark:border-slate-700/40 dark:bg-slate-800/45">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Droplets size={14} className="text-sky-500" />
              Srážky dnes
            </div>
            <div className="font-display mt-1.5 text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
              {formatPrecipMm(today.precipitation_sum[0])}
            </div>
          </div>

          <div className="rounded-2xl border border-white/60 bg-white/55 p-3.5 dark:border-slate-700/40 dark:bg-slate-800/45">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Sunrise size={14} className="text-amber-500" />
              Východ slunce
            </div>
            <div className="font-display mt-1.5 text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
              {formatHour(today.sunrise[0])}
            </div>
          </div>

          <div className="rounded-2xl border border-white/60 bg-white/55 p-3.5 dark:border-slate-700/40 dark:bg-slate-800/45">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Sunset size={14} className="text-orange-500" />
              Západ slunce
            </div>
            <div className="font-display mt-1.5 text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
              {formatHour(today.sunset[0])}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
