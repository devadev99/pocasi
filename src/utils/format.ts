import type {
  TemperatureUnit,
  UnitPreferences,
  WindUnit,
} from '../types/weather';

/**
 * Open-Meteo vrací časy v místním pásmu lokality bez posunu (např. "2027-01-01T14:00").
 * Převedením na komponenty lokálního Date zachováme přesně místní hodinu a datum lokality
 * bez ohledu na to, v jakém pásmu se nachází prohlížeč uživatele.
 */
export function parseLocalISO(iso: string): Date {
  const [datePart, timePart = '00:00'] = iso.split('T');
  const [year = 1970, month = 1, day = 1] = datePart.split('-').map(Number);
  const [hour = 0, minute = 0] = timePart.split(':').map(Number);
  return new Date(year, (month || 1) - 1, day || 1, hour || 0, minute || 0, 0, 0);
}

export function getZonedNow(timeZone: string): Date {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
    const parts = formatter.formatToParts(new Date());
    const map: Record<string, number> = {};
    for (const part of parts) {
      if (part.type !== 'literal') map[part.type] = Number(part.value);
    }
    return new Date(
      map.year || 2026,
      (map.month || 1) - 1,
      map.day || 1,
      (map.hour || 0) % 24,
      map.minute || 0,
      map.second || 0,
      0,
    );
  } catch {
    return new Date();
  }
}

export function formatClock(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatLocalTimeNow(timeZone: string): string {
  return formatClock(getZonedNow(timeZone));
}

export function formatHour(iso: string): string {
  const d = parseLocalISO(iso);
  return formatClock(d);
}

export function getDayName(iso: string, dayIndex?: number): string {
  if (dayIndex === 0) return 'Dnes';
  if (dayIndex === 1) return 'Zítra';
  const d = parseLocalISO(iso);
  const name = new Intl.DateTimeFormat('cs-CZ', { weekday: 'long' }).format(d);
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function getShortWeekday(iso: string): string {
  const name = new Intl.DateTimeFormat('cs-CZ', { weekday: 'short' }).format(
    parseLocalISO(iso),
  );
  return name.replace('.', '').charAt(0).toUpperCase() + name.replace('.', '').slice(1);
}

export function formatDateShort(iso: string): string {
  const d = parseLocalISO(iso);
  return `${d.getDate()}. ${d.getMonth() + 1}.`;
}

export function formatDateLong(iso: string): string {
  return new Intl.DateTimeFormat('cs-CZ', {
    day: 'numeric',
    month: 'long',
  }).format(parseLocalISO(iso));
}

export function formatDateFull(iso: string): string {
  return new Intl.DateTimeFormat('cs-CZ', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parseLocalISO(iso));
}

export function convertTemperature(value: number, unit: TemperatureUnit): number {
  return unit === 'F' ? (value * 9) / 5 + 32 : value;
}

export function tempSymbol(unit: TemperatureUnit): string {
  return unit === 'F' ? '°F' : '°C';
}

function avoidNegativeZero(value: number, decimals: number): number {
  const rounded = Number(value.toFixed(decimals));
  return Object.is(rounded, -0) || Math.abs(rounded) < 1e-9 ? 0 : rounded;
}

export function formatTemp(
  celsius: number,
  unit: TemperatureUnit,
  options: { withUnit?: boolean; decimals?: number } = {},
): string {
  const { withUnit = false, decimals = 0 } = options;
  const converted = avoidNegativeZero(convertTemperature(celsius, unit), decimals);
  const rounded = converted.toLocaleString('cs-CZ', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return withUnit ? `${rounded} ${tempSymbol(unit)}` : `${rounded}°`;
}

export function convertWind(kmh: number, unit: WindUnit): number {
  return unit === 'ms' ? kmh / 3.6 : kmh;
}

export function windUnitLabel(unit: WindUnit): string {
  return unit === 'ms' ? 'm/s' : 'km/h';
}

export function formatWind(
  kmh: number,
  unit: WindUnit,
  options: { withUnit?: boolean; decimals?: number } = {},
): string {
  const { withUnit = true, decimals } = options;
  const fractionDigits = decimals ?? (unit === 'ms' ? 1 : 0);
  const converted = avoidNegativeZero(convertWind(kmh, unit), fractionDigits);
  const value = converted.toLocaleString('cs-CZ', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
  return withUnit ? `${value} ${windUnitLabel(unit)}` : value;
}

export function formatNumber(value: number, decimals = 0): string {
  return avoidNegativeZero(value, decimals).toLocaleString('cs-CZ', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatPrecipMm(mm: number): string {
  const decimals = mm > 0 && mm < 10 ? 1 : mm % 1 !== 0 && mm < 50 ? 1 : 0;
  return `${formatNumber(mm, decimals)} mm`;
}

const WIND_DIRECTIONS = [
  'S',
  'SSV',
  'SV',
  'VSV',
  'V',
  'VJV',
  'JV',
  'JJV',
  'J',
  'JJZ',
  'JZ',
  'ZJZ',
  'Z',
  'ZZZ',
  'SZ',
  'SSZ',
] as const;

export function getWindDirectionAbbr(deg: number): string {
  const normalized = ((deg % 360) + 360) % 360;
  return WIND_DIRECTIONS[Math.round(normalized / 22.5) % 16];
}

export interface PressureTrendInfo {
  trend: 'rising' | 'falling' | 'steady';
  label: string;
  diff: number;
}

export function getPressureTrend(current: number, past: number): PressureTrendInfo {
  const diff = current - past;
  if (diff >= 1) {
    return { trend: 'rising', label: 'stoupá', diff };
  }
  if (diff <= -1) {
    return { trend: 'falling', label: 'klesá', diff };
  }
  return { trend: 'steady', label: 'stabilní', diff };
}

export interface UvInfo {
  label: string;
  hex: string;
  badgeClass: string;
  advice: string;
  percent: number;
}

export function getUvInfo(uv: number): UvInfo {
  const safeUv = Math.max(0, uv);
  const percent = Math.min(100, (safeUv / 11) * 100);
  if (safeUv < 3) {
    return {
      label: 'Nízké',
      hex: '#22c55e',
      badgeClass: 'bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30',
      advice: 'Ochrana pokožky obvykle není potřeba.',
      percent,
    };
  }
  if (safeUv < 6) {
    return {
      label: 'Střední',
      hex: '#eab308',
      badgeClass: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border-yellow-500/30',
      advice: 'Při pobytu venku déle než 1 hodinu použijte opalovací krém.',
      percent,
    };
  }
  if (safeUv < 8) {
    return {
      label: 'Vysoké',
      hex: '#f97316',
      badgeClass: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30',
      advice: 'Vyhněte se slunci mezi 11. a 15. hodinou, kryjte kůži.',
      percent,
    };
  }
  if (safeUv < 11) {
    return {
      label: 'Velmi vysoké',
      hex: '#ef4444',
      badgeClass: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30',
      advice: 'Hledejte stín, noste pokrývku hlavy a použijte SPF 50+.',
      percent,
    };
  }
  return {
    label: 'Extrémní',
    hex: '#a855f7',
    badgeClass: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30',
    advice: 'Pobyt na přímém slunci je zdraví nebezpečný.',
    percent,
  };
}

export function formatVisibilityKm(meters: number): string {
  const km = meters / 1000;
  if (km >= 10) return `${formatNumber(Math.round(km))} km`;
  return `${formatNumber(km, 1)} km`;
}

export function getVisibilityDescription(meters: number): string {
  if (meters >= 20000) return 'Výborná viditelnost';
  if (meters >= 10000) return 'Dobrá viditelnost';
  if (meters >= 4000) return 'Střední viditelnost';
  if (meters >= 1000) return 'Špatná viditelnost';
  return 'Velmi špatná viditelnost (mlha)';
}

export function getLocationKey(loc: { latitude: number; longitude: number }): string {
  return `${loc.latitude.toFixed(3)},${loc.longitude.toFixed(3)}`;
}

export function isSameLocation(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
): boolean {
  return (
    Math.abs(a.latitude - b.latitude) < 0.02 &&
    Math.abs(a.longitude - b.longitude) < 0.02
  );
}

export function formatCountryFlag(countryCode?: string): string {
  if (!countryCode || !/^[a-zA-Z]{2}$/.test(countryCode)) return '🌍';
  return String.fromCodePoint(
    ...countryCode
      .toUpperCase()
      .split('')
      .map((char) => 127397 + char.charCodeAt(0)),
  );
}

export function findCurrentHourIndex(times: string[], currentTime: string): number {
  const exact = times.indexOf(currentTime);
  if (exact !== -1) return exact;
  const hourPrefix = currentTime.slice(0, 13);
  const prefixMatch = times.findIndex((t) => t.startsWith(hourPrefix));
  if (prefixMatch !== -1) return prefixMatch;
  return 0;
}

export function getUnitSummary(units: UnitPreferences): string {
  return `${tempSymbol(units.temperature)} • ${windUnitLabel(units.wind)}`;
}

export function formatDurationMinutes(totalMinutes: number): string {
  const rounded = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  return `${h} h ${String(m).padStart(2, '0')} min`;
}
