import type { LocationInfo, UnitPreferences } from '../types/weather';

export const HRADEC_KRALOVE: LocationInfo = {
  id: 'hradec-kralove',
  name: 'Hradec Králové',
  admin1: 'Královéhradecký kraj',
  country: 'Česko',
  countryCode: 'CZ',
  latitude: 50.2092,
  longitude: 15.8328,
  timezone: 'Europe/Prague',
  elevation: 253,
};

export const PRAHA: LocationInfo = {
  id: 'praha',
  name: 'Praha',
  admin1: 'Praha',
  country: 'Česko',
  countryCode: 'CZ',
  latitude: 50.0755,
  longitude: 14.4378,
  timezone: 'Europe/Prague',
  elevation: 235,
};

export const DEFAULT_LOCATION: LocationInfo = HRADEC_KRALOVE;
export const GEOLOCATION_FALLBACK_LOCATION: LocationInfo = PRAHA;

export const DEFAULT_UNITS: UnitPreferences = {
  temperature: 'C',
  wind: 'kmh',
};

export const DEFAULT_FAVORITES: LocationInfo[] = [HRADEC_KRALOVE, PRAHA];

export const MAX_FAVORITES = 10;

export const STORAGE_KEYS = {
  favorites: 'hradec-pocasi.favorites',
  units: 'hradec-pocasi.units',
  theme: 'hradec-pocasi.theme',
  lastLocation: 'hradec-pocasi.lastLocation',
  lastForecast: 'hradec-pocasi.lastForecast',
} as const;
