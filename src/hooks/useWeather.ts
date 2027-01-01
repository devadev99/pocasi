import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AppErrorState,
  LocationInfo,
  WeatherForecast,
} from '../types/weather';
import { fetchWeatherForecast, WeatherApiError } from '../services/weatherApi';
import { getLocationKey } from '../utils/format';
import {
  loadCachedForecast,
  loadLastLocation,
  saveCachedForecast,
  saveLastLocation,
} from '../utils/storage';

const AUTO_REFRESH_MS = 10 * 60 * 1000;

interface DataState {
  key: string;
  forecast: WeatherForecast;
  savedAt: number;
  fromCache: boolean;
}

interface RequestState {
  key: string;
  status: 'loading' | 'success' | 'error';
  error: AppErrorState | null;
}

function toAppError(error: unknown): AppErrorState {
  if (error instanceof WeatherApiError) {
    return { kind: error.kind, message: error.message };
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      kind: 'offline',
      message: 'Jste offline. Zkontrolujte připojení k internetu a zkuste to znovu.',
    };
  }
  return {
    kind: 'unknown',
    message: 'Předpověď se nepodařilo načíst. Zkuste to prosím znovu.',
  };
}

export function useWeather() {
  const [initialLocation] = useState<LocationInfo>(() => loadLastLocation());
  const [location, setLocationState] = useState<LocationInfo>(initialLocation);
  const initialKey = getLocationKey(initialLocation);

  const memoryCacheRef = useRef<
    Map<string, { forecast: WeatherForecast; savedAt: number }>
  >(new Map());

  const [dataState, setDataState] = useState<DataState | null>(() => {
    const cached = loadCachedForecast(initialLocation);
    if (cached) {
      memoryCacheRef.current.set(initialKey, {
        forecast: cached.forecast,
        savedAt: cached.savedAt,
      });
      return {
        key: initialKey,
        forecast: cached.forecast,
        savedAt: cached.savedAt,
        fromCache: true,
      };
    }
    return null;
  });

  const [requestState, setRequestState] = useState<RequestState>(() => ({
    key: initialKey,
    status: 'loading',
    error: null,
  }));
  const [isFetching, setIsFetching] = useState(true);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [refreshNonce, setRefreshNonce] = useState(0);

  const locationKey = getLocationKey(location);

  const setLocation = useCallback((next: LocationInfo) => {
    const normalized: LocationInfo = {
      ...next,
      id: next.id || getLocationKey(next),
    };
    saveLastLocation(normalized);
    setLocationState(normalized);
  }, []);

  const refresh = useCallback(() => {
    setRefreshNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const key = locationKey;

    const cachedInMemory = memoryCacheRef.current.get(key);
    const cachedEntry = cachedInMemory
      ? null
      : loadCachedForecast(location);
    const fallbackCache =
      cachedInMemory ??
      (cachedEntry
        ? { forecast: cachedEntry.forecast, savedAt: cachedEntry.savedAt }
        : null);

    if (fallbackCache) {
      memoryCacheRef.current.set(key, fallbackCache);
      setDataState({
        key,
        forecast: fallbackCache.forecast,
        savedAt: fallbackCache.savedAt,
        fromCache: true,
      });
    }

    setRequestState((prev) =>
      prev.key === key && prev.status === 'loading'
        ? prev
        : { key, status: 'loading', error: null },
    );
    setIsFetching(true);

    fetchWeatherForecast(location, controller.signal)
      .then((forecast) => {
        if (cancelled) return;
        const savedAt = Date.now();
        memoryCacheRef.current.set(key, { forecast, savedAt });
        saveCachedForecast({ location, forecast, savedAt });
        setDataState({
          key,
          forecast,
          savedAt,
          fromCache: false,
        });
        setRequestState({ key, status: 'success', error: null });
      })
      .catch((error: unknown) => {
        if (cancelled || controller.signal.aborted) return;
        const appError = toAppError(error);
        if (fallbackCache) {
          setDataState({
            key,
            forecast: fallbackCache.forecast,
            savedAt: fallbackCache.savedAt,
            fromCache: true,
          });
          setRequestState({ key, status: 'error', error: appError });
        } else {
          setRequestState({ key, status: 'error', error: appError });
        }
      })
      .finally(() => {
        if (!cancelled) setIsFetching(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [location, locationKey, refreshNonce]);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      setRefreshNonce((n) => n + 1);
    };
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    const interval = window.setInterval(() => {
      if (navigator.onLine) setRefreshNonce((n) => n + 1);
    }, AUTO_REFRESH_MS);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.clearInterval(interval);
    };
  }, []);

  const hasCurrentData = dataState?.key === locationKey;
  const effectiveRequest: RequestState =
    requestState.key === locationKey
      ? requestState
      : { key: locationKey, status: 'loading', error: null };

  return {
    location,
    locationKey,
    setLocation,
    forecast: hasCurrentData ? dataState.forecast : null,
    savedAt: hasCurrentData ? dataState.savedAt : null,
    isFromCache: hasCurrentData ? dataState.fromCache : false,
    isLoading: !hasCurrentData && effectiveRequest.status === 'loading',
    isRefreshing: isFetching,
    error: effectiveRequest.error,
    isOnline,
    refresh,
  };
}
