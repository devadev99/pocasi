import type {
  ErrorKind,
  GeocodingResponse,
  LocationInfo,
  WeatherForecast,
} from '../types/weather';
const FORECAST_API_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const REVERSE_GEOCODE_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

const CURRENT_PARAMS = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'is_day',
  'precipitation',
  'weather_code',
  'cloud_cover',
  'pressure_msl',
  'wind_speed_10m',
  'wind_direction_10m',
  'wind_gusts_10m',
  'dew_point_2m',
  'visibility',
  'uv_index',
].join(',');

const HOURLY_PARAMS = [
  'temperature_2m',
  'relative_humidity_2m',
  'dew_point_2m',
  'apparent_temperature',
  'precipitation_probability',
  'precipitation',
  'weather_code',
  'pressure_msl',
  'cloud_cover',
  'visibility',
  'wind_speed_10m',
  'wind_direction_10m',
  'wind_gusts_10m',
  'uv_index',
  'is_day',
].join(',');

const DAILY_PARAMS = [
  'weather_code',
  'temperature_2m_max',
  'temperature_2m_min',
  'sunrise',
  'sunset',
  'uv_index_max',
  'precipitation_sum',
  'precipitation_probability_max',
  'wind_speed_10m_max',
  'wind_gusts_10m_max',
  'wind_direction_10m_dominant',
].join(',');

export class WeatherApiError extends Error {
  readonly kind: ErrorKind;

  constructor(message: string, kind: ErrorKind) {
    super(message);
    this.name = 'WeatherApiError';
    this.kind = kind;
  }
}

async function fetchJsonWithTimeout<T>(
  url: string,
  externalSignal: AbortSignal | undefined,
  timeoutMs: number,
): Promise<T> {
  const controller = new AbortController();
  let timedOut = false;

  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new WeatherApiError(
        `Server Open-Meteo vrátil chybu (${response.status}). Zkuste to prosím později.`,
        'http',
      );
    }

    const data = (await response.json()) as T & {
      error?: boolean;
      reason?: string;
    };

    if (data && data.error) {
      throw new WeatherApiError(
        data.reason || 'API vrátilo neplatnou odpověď.',
        'http',
      );
    }

    return data;
  } catch (error) {
    if (timedOut) {
      throw new WeatherApiError(
        'Načítání dat trvalo příliš dlouho. Zkontrolujte připojení a zkuste to znovu.',
        'timeout',
      );
    }
    if (externalSignal?.aborted) {
      throw error;
    }
    if (error instanceof WeatherApiError) {
      throw error;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new WeatherApiError(
        'Jste offline. Zkontrolujte připojení k internetu a zkuste to znovu.',
        'offline',
      );
    }
    if (error instanceof TypeError) {
      throw new WeatherApiError(
        'Nepodařilo se připojit k serveru s předpovědí. Zkontrolujte připojení k internetu a zkuste to znovu.',
        'unknown',
      );
    }
    throw new WeatherApiError(
      'Při načítání předpovědi došlo k neočekávané chybě.',
      'unknown',
    );
  } finally {
    window.clearTimeout(timer);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

export async function fetchWeatherForecast(
  location: LocationInfo,
  signal?: AbortSignal,
): Promise<WeatherForecast> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new WeatherApiError(
      'Pro načtení čerstvé předpovědi se prosím připojte k internetu.',
      'offline',
    );
  }

  const params = new URLSearchParams({
    latitude: location.latitude.toFixed(4),
    longitude: location.longitude.toFixed(4),
    current: CURRENT_PARAMS,
    hourly: HOURLY_PARAMS,
    daily: DAILY_PARAMS,
    timezone: 'auto',
    forecast_days: '10',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
    precipitation_unit: 'mm',
  });

  const data = await fetchJsonWithTimeout<WeatherForecast>(
    `${FORECAST_API_URL}?${params.toString()}`,
    signal,
    15000,
  );

  if (!data.current || !data.hourly || !data.daily || !data.daily.time?.length) {
    throw new WeatherApiError(
      'Pro tuto lokalitu nejsou k dispozici data předpovědi.',
      'http',
    );
  }

  return data;
}

export async function searchCities(
  query: string,
  signal?: AbortSignal,
): Promise<LocationInfo[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const params = new URLSearchParams({
    name: trimmed,
    count: '10',
    language: 'cs',
    format: 'json',
  });

  const data = await fetchJsonWithTimeout<GeocodingResponse>(
    `${GEOCODING_API_URL}?${params.toString()}`,
    signal,
    10000,
  );

  const results = Array.isArray(data.results) ? data.results : [];

  return results.map((item) => ({
    id: String(item.id),
    name: item.name,
    admin1: item.admin1,
    admin2: item.admin2,
    country: item.country,
    countryCode: item.country_code,
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone,
    elevation: item.elevation,
  }));
}

interface BigDataCloudResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryName?: string;
  countryCode?: string;
}

/**
 * Zjistí název obce z GPS souřadnic (BigDataCloud – zdarma bez klíče).
 * Při výpadku služby vrátí použitelný popisek se souřadnicemi, nikdy nevyhodí chybu.
 */
export async function reverseGeocode(
  latitude: number,
  longitude: number,
): Promise<LocationInfo> {
  const fallback: LocationInfo = {
    id: `geo-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
    name: 'Moje poloha',
    admin1: `${latitude.toFixed(3)}° N, ${longitude.toFixed(3)}° E`,
    latitude,
    longitude,
    isCurrentLocation: true,
  };

  try {
    const params = new URLSearchParams({
      latitude: latitude.toFixed(4),
      longitude: longitude.toFixed(4),
      localityLanguage: 'cs',
    });
    const data = await fetchJsonWithTimeout<BigDataCloudResponse>(
      `${REVERSE_GEOCODE_URL}?${params.toString()}`,
      undefined,
      6000,
    );
    const name = data.city || data.locality || 'Moje poloha';
    return {
      ...fallback,
      name,
      admin1:
        data.principalSubdivision && data.principalSubdivision !== name
          ? data.principalSubdivision
          : fallback.admin1,
      country: data.countryName,
      countryCode: data.countryCode,
    };
  } catch {
    return fallback;
  }
}
