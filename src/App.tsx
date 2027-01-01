import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, WifiOff } from 'lucide-react';
import { useWeather } from './hooks/useWeather';
import { reverseGeocode } from './services/weatherApi';
import {
  DEFAULT_LOCATION,
  GEOLOCATION_FALLBACK_LOCATION,
  MAX_FAVORITES,
} from './utils/constants';
import { getLocationKey, isSameLocation } from './utils/format';
import {
  loadFavorites,
  loadTheme,
  loadUnits,
  saveFavorites,
  saveTheme,
  saveUnits,
} from './utils/storage';
import { getBackgroundMood } from './utils/weatherCodes';
import type {
  LocationInfo,
  TemperatureUnit,
  ThemeMode,
  UnitPreferences,
  WindUnit,
} from './types/weather';
import { DynamicBackground } from './components/DynamicBackground';
import { Header } from './components/Header';
import { CurrentWeather } from './components/CurrentWeather';
import { MetricsGrid } from './components/MetricsGrid';
import { HourlyForecast } from './components/HourlyForecast';
import { DailyForecast } from './components/DailyForecast';
import { DashboardSkeleton } from './components/Skeletons';
import { ErrorState } from './components/ErrorState';
import { Toast } from './components/Toast';
import type { ToastMessage } from './components/Toast';

export default function App() {
  const {
    location,
    setLocation,
    forecast,
    savedAt,
    isFromCache,
    isLoading,
    isRefreshing,
    error,
    isOnline,
    refresh,
  } = useWeather();

  const [units, setUnits] = useState<UnitPreferences>(() => loadUnits());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [favorites, setFavorites] = useState<LocationInfo[]>(() => loadFavorites());
  const [isLocating, setIsLocating] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'info') => {
      setToast({ id: Date.now(), message, tone });
    },
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveTheme(theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#020617' : '#e0f2fe');
    }
  }, [theme]);

  useEffect(() => {
    saveUnits(units);
  }, [units]);

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  const handleTemperatureUnitChange = useCallback((temperature: TemperatureUnit) => {
    setUnits((prev) => ({ ...prev, temperature }));
  }, []);

  const handleWindUnitChange = useCallback((wind: WindUnit) => {
    setUnits((prev) => ({ ...prev, wind }));
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const isFavorite = favorites.some((fav) => isSameLocation(fav, location));

  const handleToggleFavoriteCurrent = useCallback(() => {
    setFavorites((prev) => {
      const exists = prev.some((fav) => isSameLocation(fav, location));
      if (exists) {
        showToast(`${location.name}: odebráno z oblíbených`, 'info');
        return prev.filter((fav) => !isSameLocation(fav, location));
      }
      if (prev.length >= MAX_FAVORITES) {
        showToast(
          `Můžete mít maximálně ${MAX_FAVORITES} oblíbených měst. Nejprve některé odeberte.`,
          'warning',
        );
        return prev;
      }
      showToast(`${location.name}: přidáno do oblíbených`, 'success');
      return [
        ...prev,
        {
          ...location,
          id: location.id || getLocationKey(location),
        },
      ];
    });
  }, [location, showToast]);

  const handleRemoveFavorite = useCallback((target: LocationInfo) => {
    setFavorites((prev) => prev.filter((fav) => !isSameLocation(fav, target)));
  }, []);

  const handleGeolocate = useCallback(() => {
    if (isLocating) return;

    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setLocation(GEOLOCATION_FALLBACK_LOCATION);
      showToast(
        'Váš prohlížeč nepodporuje geolokaci. Jako fallback zobrazuji Prahu.',
        'warning',
      );
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        void reverseGeocode(latitude, longitude)
          .then((geoLocation) => {
            setLocation(geoLocation);
            showToast(`Aktuální poloha: ${geoLocation.name}`, 'success');
          })
          .finally(() => {
            setIsLocating(false);
          });
      },
      (geoError) => {
        setIsLocating(false);
        setLocation(GEOLOCATION_FALLBACK_LOCATION);
        const message =
          geoError.code === geoError.PERMISSION_DENIED
            ? 'Přístup k poloze byl odepřen. Výchozí fallback: zobrazuji Prahu.'
            : geoError.code === geoError.TIMEOUT
              ? 'Zjišťování polohy trvalo příliš dlouho. Výchozí fallback: zobrazuji Prahu.'
              : 'Polohu se nepodařilo zjistit. Výchozí fallback: zobrazuji Prahu.';
        showToast(message, 'warning');
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 5 * 60 * 1000,
      },
    );
  }, [isLocating, setLocation, showToast]);

  const mood = forecast
    ? getBackgroundMood(forecast.current.weather_code, forecast.current.is_day === 1)
    : 'clear-day';

  const cachedTimeLabel = savedAt
    ? new Date(savedAt).toLocaleTimeString('cs-CZ', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const showDataWarningBanner =
    Boolean(forecast) && ((!isOnline) || (Boolean(error) && isFromCache));

  return (
    <div className="min-h-screen font-sans text-slate-900 dark:text-slate-100">
      <DynamicBackground mood={mood} isDark={theme === 'dark'} />

      <div className="mx-auto max-w-7xl px-3 pb-10 sm:px-6 lg:px-8">
        <Header
          location={location}
          favorites={favorites}
          units={units}
          theme={theme}
          isLocating={isLocating}
          onSelectLocation={setLocation}
          onGeolocate={handleGeolocate}
          onRemoveFavorite={handleRemoveFavorite}
          onTemperatureUnitChange={handleTemperatureUnitChange}
          onWindUnitChange={handleWindUnitChange}
          onToggleTheme={handleToggleTheme}
        />

        <main className="mt-5 space-y-6 sm:mt-6">
          {showDataWarningBanner && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/50 bg-amber-50/90 px-4 py-3 text-xs text-amber-900 shadow-sm backdrop-blur-md sm:text-sm dark:border-amber-500/40 dark:bg-amber-950/70 dark:text-amber-100"
            >
              <div className="flex items-start gap-2.5 sm:items-center">
                {!isOnline ? (
                  <WifiOff size={18} className="mt-0.5 shrink-0 text-amber-600 sm:mt-0 dark:text-amber-300" />
                ) : (
                  <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600 sm:mt-0 dark:text-amber-300" />
                )}
                <span>
                  <strong className="font-semibold">
                    {!isOnline ? 'Jste offline.' : 'Nepodařilo se aktualizovat data.'}
                  </strong>{' '}
                  Zobrazená data pocházejí z mezipaměti
                  {cachedTimeLabel ? ` (uložená v ${cachedTimeLabel})` : ''}.
                </span>
              </div>
              <button
                type="button"
                onClick={refresh}
                disabled={isRefreshing}
                className="rounded-xl bg-amber-500/20 px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-500/30 disabled:opacity-60 dark:text-amber-100"
              >
                Zkusit znovu
              </button>
            </div>
          )}

          {!forecast ? (
            isLoading ? (
              <DashboardSkeleton />
            ) : error ? (
              <ErrorState
                error={error}
                isRetrying={isRefreshing}
                onRetry={refresh}
                onGoHome={() => setLocation(DEFAULT_LOCATION)}
              />
            ) : (
              <DashboardSkeleton />
            )
          ) : (
            <>
              <CurrentWeather
                location={location}
                forecast={forecast}
                units={units}
                isFavorite={isFavorite}
                isRefreshing={isRefreshing}
                isFromCache={isFromCache}
                savedAt={savedAt}
                onToggleFavorite={handleToggleFavoriteCurrent}
                onRefresh={refresh}
              />
              <MetricsGrid forecast={forecast} units={units} />
              <HourlyForecast forecast={forecast} units={units} />
              <DailyForecast forecast={forecast} units={units} />
            </>
          )}
        </main>

        <footer className="mt-10 text-center text-xs text-slate-500 dark:text-slate-400">
          <p>
            Zdroj dat:{' '}
            <a
              href="https://open-meteo.com"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-sky-600 underline-offset-2 hover:underline dark:text-sky-400"
            >
              Open-Meteo API
            </a>{' '}
            (bez API klíče) • Předpověď na 10 dní • Aktualizace každých 10 minut
          </p>
          <p className="mt-1 text-slate-400 dark:text-slate-500">
            Všechny časy jsou zobrazovány v místním časovém pásmu zvolené lokality.
          </p>
        </footer>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
