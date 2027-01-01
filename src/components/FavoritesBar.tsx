import { Star, X } from 'lucide-react';
import type { LocationInfo } from '../types/weather';
import { isSameLocation } from '../utils/format';

interface FavoritesBarProps {
  favorites: LocationInfo[];
  currentLocation: LocationInfo;
  onSelect: (location: LocationInfo) => void;
  onRemove: (location: LocationInfo) => void;
}

export function FavoritesBar({
  favorites,
  currentLocation,
  onSelect,
  onRemove,
}: FavoritesBarProps) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="hidden shrink-0 items-center gap-1.5 text-xs font-semibold text-slate-500 sm:inline-flex dark:text-slate-400">
        <Star size={14} className="fill-amber-400 text-amber-400" />
        Oblíbené:
      </span>
      <div
        className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-0.5"
        role="group"
        aria-label="Oblíbená města – rychlé přepínání"
      >
        {favorites.length === 0 ? (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Zatím žádná — přidejte město hvězdičkou na kartě.
          </span>
        ) : (
          favorites.map((fav) => {
            const active = isSameLocation(fav, currentLocation);
            return (
              <div
                key={`${fav.id}-${fav.latitude.toFixed(2)}-${fav.longitude.toFixed(2)}`}
                className={`group flex shrink-0 items-center rounded-full border text-xs font-medium transition ${
                  active
                    ? 'border-sky-400/70 bg-sky-500 text-white shadow-md shadow-sky-500/25'
                    : 'border-slate-200/80 bg-white/70 text-slate-700 hover:border-sky-300 hover:bg-white dark:border-slate-700/70 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(fav)}
                  aria-current={active ? 'true' : undefined}
                  className="py-1.5 pl-3 pr-1.5 text-left"
                  title={`Zobrazit předpověď pro ${fav.name}`}
                >
                  {fav.name}
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(fav)}
                  aria-label={`Odebrat ${fav.name} z oblíbených`}
                  title={`Odebrat ${fav.name}`}
                  className={`mr-1.5 rounded-full p-0.5 transition ${
                    active
                      ? 'text-white/80 hover:bg-white/20 hover:text-white'
                      : 'text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-white'
                  }`}
                >
                  <X size={13} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
