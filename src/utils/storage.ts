import { DEFAULT_FAVORITES, DEFAULT_LOCATION, DEFAULT_UNITS, STORAGE_KEYS } from './constants';
import { getLocationKey } from './format';
import type {
  CachedForecastEntry,
  LocationInfo,
  ThemeMode,
  UnitPreferences,
} from '../types/weather';

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage může být plný nebo blokovaný (soukromý režim) – aplikace běží dál v paměti.
  }
}

function isValidLocation(value: unknown): value is LocationInfo {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<LocationInfo>;
  return (
    typeof candidate.name === 'string' &&
    typeof candidate.latitude === 'number' &&
    typeof candidate.longitude === 'number' &&
    Number.isFinite(candidate.latitude) &&
    Number.isFinite(candidate.longitude)
  );
}

export function loadFavorites(): LocationInfo[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.favorites);
    if (raw === null) {
      writeJson(STORAGE_KEYS.favorites, DEFAULT_FAVORITES);
      return DEFAULT_FAVORITES;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidLocation).map((loc) => ({
      ...loc,
      id: loc.id || getLocationKey(loc),
    }));
  } catch {
    return DEFAULT_FAVORITES;
  }
}

export function saveFavorites(favorites: LocationInfo[]): void {
  writeJson(STORAGE_KEYS.favorites, favorites);
}

export function loadUnits(): UnitPreferences {
  const stored = readJson<Partial<UnitPreferences>>(STORAGE_KEYS.units);
  if (!stored) return DEFAULT_UNITS;
  return {
    temperature: stored.temperature === 'F' ? 'F' : 'C',
    wind: stored.wind === 'ms' ? 'ms' : 'kmh',
  };
}

export function saveUnits(units: UnitPreferences): void {
  writeJson(STORAGE_KEYS.units, units);
}

export function loadTheme(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEYS.theme);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // ignore
  }
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.theme, theme);
  } catch {
    // ignore
  }
}

export function loadLastLocation(): LocationInfo {
  const stored = readJson<LocationInfo>(STORAGE_KEYS.lastLocation);
  if (isValidLocation(stored)) {
    return { ...stored, id: stored.id || getLocationKey(stored) };
  }
  return DEFAULT_LOCATION;
}

export function saveLastLocation(location: LocationInfo): void {
  writeJson(STORAGE_KEYS.lastLocation, location);
}

export function loadCachedForecast(
  location: LocationInfo,
): CachedForecastEntry | null {
  const entry = readJson<CachedForecastEntry>(STORAGE_KEYS.lastForecast);
  if (!entry || !entry.forecast || !entry.location) return null;
  if (getLocationKey(entry.location) !== getLocationKey(location)) return null;
  if (!entry.forecast.current || !entry.forecast.hourly || !entry.forecast.daily) {
    return null;
  }
  return entry;
}

export function saveCachedForecast(entry: CachedForecastEntry): void {
  writeJson(STORAGE_KEYS.lastForecast, entry);
}
