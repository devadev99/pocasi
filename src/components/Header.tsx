import { CloudSun, Loader2, LocateFixed, Moon, Sun } from 'lucide-react';
import type {
  LocationInfo,
  TemperatureUnit,
  ThemeMode,
  UnitPreferences,
  WindUnit,
} from '../types/weather';
import { SearchBar } from './SearchBar';
import { FavoritesBar } from './FavoritesBar';

interface HeaderProps {
  location: LocationInfo;
  favorites: LocationInfo[];
  units: UnitPreferences;
  theme: ThemeMode;
  isLocating: boolean;
  onSelectLocation: (location: LocationInfo) => void;
  onGeolocate: () => void;
  onRemoveFavorite: (location: LocationInfo) => void;
  onTemperatureUnitChange: (unit: TemperatureUnit) => void;
  onWindUnitChange: (unit: WindUnit) => void;
  onToggleTheme: () => void;
}

export function Header({
  location,
  favorites,
  units,
  theme,
  isLocating,
  onSelectLocation,
  onGeolocate,
  onRemoveFavorite,
  onTemperatureUnitChange,
  onWindUnitChange,
  onToggleTheme,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 pt-3 sm:pt-4">
      <div className="glass-card space-y-3 rounded-3xl px-4 py-3.5 sm:px-6 sm:py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-500 text-white shadow-lg shadow-sky-500/30 sm:h-12 sm:w-12">
              <CloudSun size={26} strokeWidth={2} />
            </div>
            <div>
              <div className="font-display text-lg font-bold leading-tight tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                Počasí Hradec
              </div>
              <p className="text-[11px] text-slate-500 sm:text-xs dark:text-slate-400">
                Hradec Králové a celý svět • Open-Meteo
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onGeolocate}
              disabled={isLocating}
              title="Použít moji aktuální polohu (výchozí fallback: Praha)"
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300/60 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-500/20 disabled:opacity-60 sm:text-sm dark:border-sky-500/30 dark:text-sky-300"
            >
              {isLocating ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <LocateFixed size={16} />
              )}
              <span className="hidden sm:inline">
                {isLocating ? 'Hledám polohu…' : 'Moje poloha'}
              </span>
            </button>

            <div
              role="group"
              aria-label="Jednotka teploty"
              className="flex rounded-xl border border-slate-200/80 bg-slate-100/80 p-0.5 dark:border-slate-700/70 dark:bg-slate-800/80"
            >
              {(['C', 'F'] as const).map((unit) => (
                <button
                  key={unit}
                  type="button"
                  aria-pressed={units.temperature === unit}
                  onClick={() => onTemperatureUnitChange(unit)}
                  className={`rounded-[10px] px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 sm:text-sm ${
                    units.temperature === unit
                      ? 'bg-white text-sky-600 shadow-sm dark:bg-slate-700 dark:text-sky-300'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  °{unit}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Jednotka rychlosti větru"
              className="flex rounded-xl border border-slate-200/80 bg-slate-100/80 p-0.5 dark:border-slate-700/70 dark:bg-slate-800/80"
            >
              {(['kmh', 'ms'] as const).map((unit) => (
                <button
                  key={unit}
                  type="button"
                  aria-pressed={units.wind === unit}
                  onClick={() => onWindUnitChange(unit)}
                  className={`rounded-[10px] px-2 py-1.5 text-xs font-semibold transition sm:px-2.5 sm:text-sm ${
                    units.wind === unit
                      ? 'bg-white text-sky-600 shadow-sm dark:bg-slate-700 dark:text-sky-300'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {unit === 'kmh' ? 'km/h' : 'm/s'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Přepnout do světlého režimu'
                  : 'Přepnout do tmavého režimu'
              }
              title={
                theme === 'dark' ? 'Světlý režim' : 'Tmavý režim'
              }
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-amber-500 transition hover:bg-white dark:border-slate-700/70 dark:bg-slate-800/80 dark:text-indigo-300 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="w-full shrink-0 lg:w-[400px]">
            <SearchBar onSelectLocation={onSelectLocation} />
          </div>
          <div className="min-w-0 flex-1">
            <FavoritesBar
              favorites={favorites}
              currentLocation={location}
              onSelect={onSelectLocation}
              onRemove={onRemoveFavorite}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
