import { useId } from 'react';
import type { ReactNode } from 'react';
import {
  Cloud,
  Droplet,
  Droplets,
  Eye,
  Gauge,
  Minus,
  Sun,
  Sunrise,
  Sunset,
  TrendingDown,
  TrendingUp,
  Umbrella,
  Wind,
} from 'lucide-react';
import type { UnitPreferences, WeatherForecast } from '../types/weather';
import {
  findCurrentHourIndex,
  formatDurationMinutes,
  formatHour,
  formatNumber,
  formatPrecipMm,
  formatTemp,
  formatVisibilityKm,
  formatWind,
  getPressureTrend,
  getUvInfo,
  getVisibilityDescription,
  getWindDirectionAbbr,
  getZonedNow,
  parseLocalISO,
  windUnitLabel,
} from '../utils/format';

interface MetricsGridProps {
  forecast: WeatherForecast;
  units: UnitPreferences;
}

interface CardShellProps {
  title: string;
  icon: ReactNode;
  iconBg: string;
  badge?: ReactNode;
  className?: string;
  children: ReactNode;
}

function MetricCard({
  title,
  icon,
  iconBg,
  badge,
  className = '',
  children,
}: CardShellProps) {
  return (
    <section
      className={`glass-card flex flex-col rounded-3xl p-5 transition-shadow hover:shadow-xl ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-2xl ${iconBg}`}
          >
            {icon}
          </span>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {title}
          </h3>
        </div>
        {badge}
      </div>
      <div className="mt-4 flex flex-1 flex-col justify-between">{children}</div>
    </section>
  );
}

function WindCompass({ direction }: { direction: number }) {
  const gradientId = useId();
  const rotation = (direction + 180) % 360;

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 160 160"
        className="h-36 w-36 sm:h-40 sm:w-40"
        role="img"
        aria-label={`Kompas se směrem větru ${direction} stupňů`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>
        <circle
          cx="80"
          cy="80"
          r="71"
          className="fill-white/50 stroke-slate-200 dark:fill-slate-800/60 dark:stroke-slate-700"
          strokeWidth="1.5"
        />
        <circle
          cx="80"
          cy="80"
          r="52"
          fill="none"
          strokeDasharray="2 5"
          className="stroke-slate-200 dark:stroke-slate-700"
          strokeWidth="1"
        />
        {Array.from({ length: 36 }, (_, i) => {
          const angle = (i * 10 * Math.PI) / 180;
          const inner = i % 9 === 0 ? 60 : i % 3 === 0 ? 63 : 66;
          const x1 = 80 + inner * Math.sin(angle);
          const y1 = 80 - inner * Math.cos(angle);
          const x2 = 80 + 69 * Math.sin(angle);
          const y2 = 80 - 69 * Math.cos(angle);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              strokeWidth={i % 9 === 0 ? 2 : 1}
              className="stroke-slate-300 dark:stroke-slate-600"
            />
          );
        })}
        <text
          x="80"
          y="28"
          textAnchor="middle"
          className="fill-slate-700 text-[13px] font-bold dark:fill-slate-200"
        >
          S
        </text>
        <text
          x="136"
          y="85"
          textAnchor="middle"
          className="fill-slate-700 text-[13px] font-bold dark:fill-slate-200"
        >
          V
        </text>
        <text
          x="80"
          y="141"
          textAnchor="middle"
          className="fill-slate-700 text-[13px] font-bold dark:fill-slate-200"
        >
          J
        </text>
        <text
          x="24"
          y="85"
          textAnchor="middle"
          className="fill-slate-700 text-[13px] font-bold dark:fill-slate-200"
        >
          Z
        </text>

        <g transform={`rotate(${rotation} 80 80)`} className="transition-transform duration-700">
          <line
            x1="80"
            y1="110"
            x2="80"
            y2="52"
            stroke={`url(#${gradientId})`}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <polygon
            points="80,36 68,56 92,56"
            fill={`url(#${gradientId})`}
          />
          <circle cx="80" cy="114" r="4.5" fill="#6366f1" />
        </g>
        <circle
          cx="80"
          cy="80"
          r="5"
          className="fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-500"
          strokeWidth="2"
        />
      </svg>
      <span className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
        Kam vítr fouká
      </span>
    </div>
  );
}

export function MetricsGrid({ forecast, units }: MetricsGridProps) {
  const current = forecast.current;
  const hourly = forecast.hourly;
  const currentIdx = findCurrentHourIndex(hourly.time, current.time);

  const precipProbability =
    hourly.precipitation_probability[currentIdx] ??
    forecast.daily.precipitation_probability_max[0] ??
    0;

  const pastIdx = Math.max(0, currentIdx - 3);
  const pastPressure = hourly.pressure_msl[pastIdx] ?? current.pressure_msl;
  const pressureTrend = getPressureTrend(current.pressure_msl, pastPressure);
  const uv = getUvInfo(current.uv_index);

  const windAbbr = getWindDirectionAbbr(current.wind_direction_10m);

  // Výpočet polohy Slunce na denní obloukové dráze v místním čase lokality.
  const sunriseDate = parseLocalISO(forecast.daily.sunrise[0]);
  const sunsetDate = parseLocalISO(forecast.daily.sunset[0]);
  const sunriseMin = sunriseDate.getHours() * 60 + sunriseDate.getMinutes();
  const sunsetMin = sunsetDate.getHours() * 60 + sunsetDate.getMinutes();
  const nowZoned = getZonedNow(forecast.timezone);
  const nowMin = nowZoned.getHours() * 60 + nowZoned.getMinutes() + nowZoned.getSeconds() / 60;
  const daySpan = Math.max(1, sunsetMin - sunriseMin);
  const sunProgress = Math.min(1, Math.max(0, (nowMin - sunriseMin) / daySpan));
  const sunIsUp = nowMin >= sunriseMin && nowMin <= sunsetMin;

  const p0 = { x: 24, y: 102 };
  const p1 = { x: 120, y: -18 };
  const p2 = { x: 216, y: 102 };
  const t = sunProgress;
  const sunX = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x;
  const sunY = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;
  const arcPath = `M ${p0.x} ${p0.y} Q ${p1.x} ${p1.y} ${p2.x} ${p2.y}`;
  const sunGradientId = useId();

  const PressureTrendIcon =
    pressureTrend.trend === 'rising'
      ? TrendingUp
      : pressureTrend.trend === 'falling'
        ? TrendingDown
        : Minus;

  return (
    <section aria-label="Detailní meteorologické údaje">
      <h2 className="sr-only">Detailní meteorologické údaje</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* VÍTR */}
        <MetricCard
          title="Vítr"
          icon={<Wind size={20} className="text-sky-600 dark:text-sky-300" />}
          iconBg="bg-sky-500/15"
          badge={
            <span className="rounded-lg bg-sky-500/10 px-2 py-1 text-xs font-bold text-sky-700 dark:text-sky-300">
              {windAbbr} • {Math.round(current.wind_direction_10m)}°
            </span>
          }
          className="sm:col-span-2 lg:col-span-2"
        >
          <div className="flex flex-col items-center justify-between gap-5 sm:flex-row sm:gap-8">
            <div className="w-full flex-1 space-y-4">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-4xl font-bold text-slate-900 sm:text-5xl dark:text-white">
                    {formatWind(current.wind_speed_10m, units.wind, { withUnit: false })}
                  </span>
                  <span className="text-base font-semibold text-slate-500 dark:text-slate-400">
                    {windUnitLabel(units.wind)}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Rychlost větru ve výši 10 m
                </p>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between rounded-xl bg-white/50 px-3 py-2 dark:bg-slate-800/45">
                  <span className="text-slate-500 dark:text-slate-400">Nárazy větru</span>
                  <strong className="font-semibold text-slate-800 dark:text-slate-100">
                    {formatWind(current.wind_gusts_10m, units.wind)}
                  </strong>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white/50 px-3 py-2 dark:bg-slate-800/45">
                  <span className="text-slate-500 dark:text-slate-400">Směr větru</span>
                  <strong className="font-semibold text-slate-800 dark:text-slate-100">
                    {windAbbr} ({Math.round(current.wind_direction_10m)}°)
                  </strong>
                </div>
              </div>
            </div>
            <WindCompass direction={current.wind_direction_10m} />
          </div>
        </MetricCard>

        {/* SRÁŽKY */}
        <MetricCard
          title="Srážky"
          icon={<Droplets size={20} className="text-blue-600 dark:text-blue-300" />}
          iconBg="bg-blue-500/15"
        >
          <div>
            <div className="font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
              {formatPrecipMm(current.precipitation)}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Aktuální úhrn srážek
            </p>
          </div>
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <Umbrella size={15} className="text-sky-500" />
                Pravděpodobnost
              </span>
              <strong className="font-semibold text-slate-800 dark:text-slate-100">
                {Math.round(precipProbability)} %
              </strong>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700/70">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500 transition-all duration-700"
                style={{ width: `${Math.min(100, Math.max(0, precipProbability))}%` }}
              />
            </div>
          </div>
        </MetricCard>

        {/* VLHKOST */}
        <MetricCard
          title="Vlhkost vzduchu"
          icon={<Droplet size={20} className="text-teal-600 dark:text-teal-300" />}
          iconBg="bg-teal-500/15"
        >
          <div>
            <div className="font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
              {Math.round(current.relative_humidity_2m)}{' '}
              <span className="text-2xl text-slate-400">%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700/70">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-400 to-cyan-500 transition-all duration-700"
                style={{ width: `${Math.min(100, Math.max(0, current.relative_humidity_2m))}%` }}
              />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between rounded-xl bg-white/50 px-3 py-2.5 text-sm dark:bg-slate-800/45">
            <span className="text-slate-500 dark:text-slate-400">Rosný bod</span>
            <strong className="font-semibold text-slate-800 dark:text-slate-100">
              {formatTemp(current.dew_point_2m, units.temperature, { withUnit: true })}
            </strong>
          </div>
        </MetricCard>

        {/* TLAK */}
        <MetricCard
          title="Atmosférický tlak"
          icon={<Gauge size={20} className="text-indigo-600 dark:text-indigo-300" />}
          iconBg="bg-indigo-500/15"
        >
          <div>
            <div className="font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
              {formatNumber(current.pressure_msl, 0)}{' '}
              <span className="text-xl font-semibold text-slate-400">hPa</span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Přepočteno na hladinu moře
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between rounded-xl bg-white/50 px-3 py-2.5 text-sm dark:bg-slate-800/45">
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                pressureTrend.trend === 'rising'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : pressureTrend.trend === 'falling'
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <PressureTrendIcon size={17} />
              {pressureTrend.label}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {pressureTrend.diff > 0 ? '+' : ''}
              {formatNumber(pressureTrend.diff, 1)} hPa / 3 h
            </span>
          </div>
        </MetricCard>

        {/* UV INDEX */}
        <MetricCard
          title="UV index"
          icon={<Sun size={20} className="text-amber-600 dark:text-amber-300" />}
          iconBg="bg-amber-500/15"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
                {formatNumber(current.uv_index, 1)}
              </span>
              <span
                className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${uv.badgeClass}`}
              >
                {uv.label}
              </span>
            </div>
            <div className="relative mt-4">
              <div
                className="h-2.5 w-full rounded-full"
                style={{
                  background:
                    'linear-gradient(90deg, #22c55e 0%, #eab308 27%, #f97316 54%, #ef4444 80%, #a855f7 100%)',
                }}
              />
              <div
                className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-slate-900 shadow transition-all duration-500 dark:bg-white dark:border-slate-900"
                style={{ left: `${Math.min(97, Math.max(3, uv.percent))}%` }}
                aria-hidden="true"
              />
            </div>
            <div className="mt-1 flex justify-between text-[10px] font-medium text-slate-400">
              <span>0</span>
              <span>3</span>
              <span>6</span>
              <span>8</span>
              <span>11+</span>
            </div>
            <p className="mt-2.5 text-xs leading-snug text-slate-500 dark:text-slate-400">
              {uv.advice}
            </p>
          </div>
        </MetricCard>

        {/* VIDITELNOST A OBLAČNOST */}
        <MetricCard
          title="Viditelnost a oblačnost"
          icon={<Eye size={20} className="text-cyan-600 dark:text-cyan-300" />}
          iconBg="bg-cyan-500/15"
        >
          <div>
            <div className="flex items-baseline justify-between">
              <span className="font-display text-3xl font-bold text-slate-900 dark:text-white">
                {formatVisibilityKm(current.visibility)}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {getVisibilityDescription(current.visibility)}
            </p>
          </div>

          <div className="mt-4 space-y-2 border-t border-slate-200/60 pt-3.5 dark:border-slate-700/50">
            <div className="flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <Cloud size={15} className="text-slate-400" />
                Oblačnost
              </span>
              <strong className="font-semibold text-slate-800 dark:text-slate-100">
                {Math.round(current.cloud_cover)} %
              </strong>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700/70">
              <div
                className="h-full rounded-full bg-gradient-to-r from-slate-400 to-slate-500 transition-all duration-700 dark:from-slate-400 dark:to-slate-300"
                style={{ width: `${Math.min(100, Math.max(0, current.cloud_cover))}%` }}
              />
            </div>
          </div>
        </MetricCard>

        {/* SLUNCE */}
        <MetricCard
          title="Slunce"
          icon={<Sunrise size={20} className="text-orange-500 dark:text-orange-300" />}
          iconBg="bg-orange-500/15"
        >
          <div>
            <svg
              viewBox="0 0 240 120"
              className="h-auto w-full overflow-visible"
              role="img"
              aria-label={`Dráha slunce od východu ${formatHour(forecast.daily.sunrise[0])} do západu ${formatHour(forecast.daily.sunset[0])}`}
            >
              <defs>
                <linearGradient id={sunGradientId} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="50%" stopColor="#fbbf24" />
                  <stop offset="100%" stopColor="#f97316" />
                </linearGradient>
              </defs>
              <line
                x1="8"
                y1={p0.y}
                x2="232"
                y2={p0.y}
                strokeDasharray="4 4"
                className="stroke-slate-300 dark:stroke-slate-600"
                strokeWidth="1.5"
              />
              <path
                d={arcPath}
                fill="none"
                className="stroke-slate-200 dark:stroke-slate-700"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {sunProgress > 0 && (
                <path
                  d={arcPath}
                  fill="none"
                  stroke={`url(#${sunGradientId})`}
                  strokeWidth="4"
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray={`${sunProgress * 100} 100`}
                />
              )}
              <circle cx={p0.x} cy={p0.y} r="3.5" fill="#f59e0b" />
              <circle cx={p2.x} cy={p2.y} r="3.5" fill="#f97316" />
              <circle
                cx={sunX}
                cy={sunY}
                r="15"
                fill={sunIsUp ? '#fbbf24' : '#6366f1'}
                opacity="0.2"
              />
              <circle
                cx={sunX}
                cy={sunY}
                r="7.5"
                fill={sunIsUp ? '#f59e0b' : '#6366f1'}
                className="stroke-white dark:stroke-slate-900"
                strokeWidth="2.5"
              />
            </svg>
            <div className="mt-1 flex items-center justify-between text-sm">
              <div>
                <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <Sunrise size={13} className="text-amber-500" />
                  Východ
                </div>
                <strong className="font-display text-base font-bold text-slate-800 dark:text-slate-100">
                  {formatHour(forecast.daily.sunrise[0])}
                </strong>
              </div>
              <div className="text-right">
                <div className="flex items-center justify-end gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <Sunset size={13} className="text-orange-500" />
                  Západ
                </div>
                <strong className="font-display text-base font-bold text-slate-800 dark:text-slate-100">
                  {formatHour(forecast.daily.sunset[0])}
                </strong>
              </div>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Denní světlo: {formatDurationMinutes(sunsetMin - sunriseMin)}</span>
            <span className={sunIsUp ? 'text-amber-600 dark:text-amber-400 font-semibold' : ''}>
              {sunIsUp ? 'Nad obzorem' : 'Pod obzorem'}
            </span>
          </div>
        </MetricCard>
      </div>
    </section>
  );
}
