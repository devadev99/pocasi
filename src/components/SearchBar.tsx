import { useEffect, useId, useRef, useState } from 'react';
import { Loader2, MapPin, Search, X } from 'lucide-react';
import { searchCities, WeatherApiError } from '../services/weatherApi';
import { useDebounce } from '../hooks/useDebounce';
import { formatCountryFlag } from '../utils/format';
import type { LocationInfo } from '../types/weather';

interface SearchBarProps {
  onSelectLocation: (location: LocationInfo) => void;
}

export function SearchBar({ onSelectLocation }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LocationInfo[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const debouncedQuery = useDebounce(query, 300);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearchError(null);
      setIsSearching(false);
      setHighlightedIndex(-1);
      return;
    }

    const controller = new AbortController();
    setIsSearching(true);
    setSearchError(null);

    searchCities(trimmed, controller.signal)
      .then((cities) => {
        if (controller.signal.aborted) return;
        setResults(cities);
        setHighlightedIndex(cities.length > 0 ? 0 : -1);
        setIsOpen(true);
        setIsSearching(false);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResults([]);
        setHighlightedIndex(-1);
        setIsOpen(true);
        setIsSearching(false);
        setSearchError(
          error instanceof WeatherApiError
            ? error.message
            : 'Vyhledávání se nezdařilo. Zkontrolujte připojení k internetu.',
        );
      });

    return () => controller.abort();
  }, [debouncedQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectLocation = (loc: LocationInfo) => {
    onSelectLocation(loc);
    setQuery('');
    setResults([]);
    setIsOpen(false);
    setSearchError(null);
    setHighlightedIndex(-1);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        return;
      }
      if (results.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % results.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length > 0) {
        setHighlightedIndex((prev) =>
          prev <= 0 ? results.length - 1 : prev - 1,
        );
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (isOpen && results.length > 0) {
        const index = highlightedIndex >= 0 ? highlightedIndex : 0;
        const target = results[index];
        if (target) selectLocation(target);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setHighlightedIndex(-1);
    }
  };

  const trimmedQuery = query.trim();
  const showHintOnly =
    isOpen &&
    trimmedQuery.length === 1 &&
    !isSearching &&
    results.length === 0;
  const showEmptyState =
    isOpen &&
    trimmedQuery.length >= 2 &&
    !isSearching &&
    !searchError &&
    results.length === 0;
  const showDropdown =
    isOpen &&
    (isSearching ||
      results.length > 0 ||
      Boolean(searchError) ||
      showEmptyState ||
      showHintOnly);

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
        <Search size={19} />
      </div>
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showDropdown}
        aria-controls={listboxId}
        aria-activedescendant={
          highlightedIndex >= 0 && results[highlightedIndex]
            ? `${listboxId}-option-${highlightedIndex}`
            : undefined
        }
        aria-label="Vyhledat město"
        value={query}
        onChange={(e) => {
          const value = e.target.value;
          setQuery(value);
          setIsOpen(true);
          setHighlightedIndex(-1);
          if (value.trim().length >= 2) {
            setIsSearching(true);
          } else {
            setIsSearching(false);
          }
        }}
        onFocus={() => {
          if (
            query.trim().length >= 2 &&
            (results.length > 0 || searchError)
          ) {
            setIsOpen(true);
          }
        }}
        onKeyDown={handleKeyDown}
        placeholder="Hledat město (např. Brno, Liberec, Vídeň…)"
        autoComplete="off"
        spellCheck={false}
        className="w-full rounded-2xl border border-slate-200/80 bg-white/80 py-2.5 pl-11 pr-10 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-400/15 dark:border-slate-700/70 dark:bg-slate-800/75 dark:text-white dark:placeholder:text-slate-400 dark:focus:bg-slate-800"
      />
      {(query.length > 0 || isSearching) && (
        <div className="absolute inset-y-0 right-2.5 flex items-center gap-1">
          {isSearching && (
            <Loader2 size={17} className="animate-spin text-sky-500" aria-label="Vyhledávám" />
          )}
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setResults([]);
                setSearchError(null);
                setIsOpen(false);
                inputRef.current?.focus();
              }}
              aria-label="Vymazat vyhledávání"
              className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-100"
            >
              <X size={15} />
            </button>
          )}
        </div>
      )}

      {showDropdown && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-2xl shadow-slate-900/15 backdrop-blur-xl dark:border-slate-700/80 dark:bg-slate-900/95">
          {isSearching && results.length === 0 ? (
            <div className="flex items-center gap-3 px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 size={18} className="animate-spin text-sky-500" />
              Hledám města pro „{trimmedQuery}“…
            </div>
          ) : searchError ? (
            <div className="px-4 py-4 text-sm text-red-600 dark:text-red-300" role="alert">
              {searchError}
            </div>
          ) : showHintOnly ? (
            <div className="px-4 py-3.5 text-xs text-slate-500 dark:text-slate-400">
              Pro našeptávač zadejte alespoň 2 znaky názvu města.
            </div>
          ) : showEmptyState ? (
            <div className="px-4 py-5 text-center">
              <MapPin className="mx-auto mb-2 text-slate-400" size={26} />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Město „{trimmedQuery}“ nebylo nalezeno
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Zkuste jiný název, případně doplňte stát (např. „Hradec Králové“).
              </p>
            </div>
          ) : (
            <ul
              id={listboxId}
              role="listbox"
              aria-label="Výsledky vyhledávání měst"
              className="thin-scrollbar max-h-80 overflow-y-auto p-1.5"
            >
              {results.map((loc, index) => (
                <li
                  key={`${loc.id}-${loc.latitude}-${loc.longitude}`}
                  id={`${listboxId}-option-${index}`}
                  role="option"
                  aria-selected={index === highlightedIndex}
                >
                  <button
                    type="button"
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => selectLocation(loc)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                      index === highlightedIndex
                        ? 'bg-sky-500/12 text-slate-900 dark:bg-sky-400/15 dark:text-white'
                        : 'text-slate-800 hover:bg-slate-100/80 dark:text-slate-200 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <span className="text-xl leading-none" aria-hidden="true">
                      {formatCountryFlag(loc.countryCode)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">
                        {loc.name}
                      </span>
                      <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                        {[loc.admin1, loc.country].filter(Boolean).join(' • ') ||
                          `${loc.latitude.toFixed(2)}° N, ${loc.longitude.toFixed(2)}° E`}
                      </span>
                    </span>
                    {loc.countryCode && (
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                        {loc.countryCode}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
