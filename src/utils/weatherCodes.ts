import type { BackgroundMood } from '../types/weather';

export type WeatherIconKind =
  | 'sun'
  | 'moon'
  | 'cloud-sun'
  | 'cloud-moon'
  | 'cloud'
  | 'cloud-fog'
  | 'cloud-drizzle'
  | 'cloud-rain'
  | 'cloud-heavy-rain'
  | 'cloud-snow'
  | 'snowflake'
  | 'cloud-hail'
  | 'cloud-lightning';

export interface WeatherCodeInfo {
  label: string;
  icon: WeatherIconKind;
  iconClassName: string;
}

interface CodeDefinition {
  label: string;
  dayIcon: WeatherIconKind;
  nightIcon?: WeatherIconKind;
  dayColor: string;
  nightColor?: string;
}

const WMO_MAP: Record<number, CodeDefinition> = {
  0: {
    label: 'Jasno',
    dayIcon: 'sun',
    nightIcon: 'moon',
    dayColor: 'text-amber-400 drop-shadow-[0_0_18px_rgba(251,191,36,0.45)]',
    nightColor: 'text-indigo-200 drop-shadow-[0_0_18px_rgba(165,180,252,0.4)]',
  },
  1: {
    label: 'Převážně jasno',
    dayIcon: 'cloud-sun',
    nightIcon: 'cloud-moon',
    dayColor: 'text-amber-400',
    nightColor: 'text-indigo-300',
  },
  2: {
    label: 'Polojasno',
    dayIcon: 'cloud-sun',
    nightIcon: 'cloud-moon',
    dayColor: 'text-sky-400',
    nightColor: 'text-slate-300',
  },
  3: {
    label: 'Zataženo',
    dayIcon: 'cloud',
    nightIcon: 'cloud',
    dayColor: 'text-slate-400 dark:text-slate-300',
    nightColor: 'text-slate-400',
  },
  45: {
    label: 'Mlha',
    dayIcon: 'cloud-fog',
    nightIcon: 'cloud-fog',
    dayColor: 'text-slate-400',
    nightColor: 'text-slate-400',
  },
  48: {
    label: 'Mlha s námrazou',
    dayIcon: 'cloud-fog',
    nightIcon: 'cloud-fog',
    dayColor: 'text-cyan-300',
    nightColor: 'text-cyan-300',
  },
  51: {
    label: 'Slabé mrholení',
    dayIcon: 'cloud-drizzle',
    nightIcon: 'cloud-drizzle',
    dayColor: 'text-sky-400',
  },
  53: {
    label: 'Mrholení',
    dayIcon: 'cloud-drizzle',
    nightIcon: 'cloud-drizzle',
    dayColor: 'text-sky-500',
  },
  55: {
    label: 'Silné mrholení',
    dayIcon: 'cloud-drizzle',
    nightIcon: 'cloud-drizzle',
    dayColor: 'text-sky-600 dark:text-sky-400',
  },
  56: {
    label: 'Mrznoucí mrholení',
    dayIcon: 'cloud-drizzle',
    nightIcon: 'cloud-drizzle',
    dayColor: 'text-cyan-400',
  },
  57: {
    label: 'Silné mrznoucí mrholení',
    dayIcon: 'cloud-drizzle',
    nightIcon: 'cloud-drizzle',
    dayColor: 'text-cyan-500',
  },
  61: {
    label: 'Slabý déšť',
    dayIcon: 'cloud-rain',
    nightIcon: 'cloud-rain',
    dayColor: 'text-sky-500',
  },
  63: {
    label: 'Déšť',
    dayIcon: 'cloud-rain',
    nightIcon: 'cloud-rain',
    dayColor: 'text-blue-500',
  },
  65: {
    label: 'Silný déšť',
    dayIcon: 'cloud-heavy-rain',
    nightIcon: 'cloud-heavy-rain',
    dayColor: 'text-blue-600 dark:text-blue-400',
  },
  66: {
    label: 'Mrznoucí déšť',
    dayIcon: 'cloud-heavy-rain',
    nightIcon: 'cloud-heavy-rain',
    dayColor: 'text-cyan-500',
  },
  67: {
    label: 'Silný mrznoucí déšť',
    dayIcon: 'cloud-heavy-rain',
    nightIcon: 'cloud-heavy-rain',
    dayColor: 'text-cyan-600 dark:text-cyan-400',
  },
  71: {
    label: 'Slabé sněžení',
    dayIcon: 'cloud-snow',
    nightIcon: 'cloud-snow',
    dayColor: 'text-sky-300',
  },
  73: {
    label: 'Sněžení',
    dayIcon: 'cloud-snow',
    nightIcon: 'cloud-snow',
    dayColor: 'text-sky-400',
  },
  75: {
    label: 'Silné sněžení',
    dayIcon: 'cloud-snow',
    nightIcon: 'cloud-snow',
    dayColor: 'text-sky-500',
  },
  77: {
    label: 'Sněhová zrna',
    dayIcon: 'snowflake',
    nightIcon: 'snowflake',
    dayColor: 'text-sky-300',
  },
  80: {
    label: 'Slabé přeháňky',
    dayIcon: 'cloud-rain',
    nightIcon: 'cloud-rain',
    dayColor: 'text-sky-500',
  },
  81: {
    label: 'Dešťové přeháňky',
    dayIcon: 'cloud-heavy-rain',
    nightIcon: 'cloud-heavy-rain',
    dayColor: 'text-blue-500',
  },
  82: {
    label: 'Silné přeháňky',
    dayIcon: 'cloud-heavy-rain',
    nightIcon: 'cloud-heavy-rain',
    dayColor: 'text-blue-700 dark:text-blue-400',
  },
  85: {
    label: 'Sněhové přeháňky',
    dayIcon: 'cloud-snow',
    nightIcon: 'cloud-snow',
    dayColor: 'text-sky-400',
  },
  86: {
    label: 'Silné sněhové přeháňky',
    dayIcon: 'cloud-snow',
    nightIcon: 'cloud-snow',
    dayColor: 'text-sky-600 dark:text-sky-300',
  },
  95: {
    label: 'Bouřka',
    dayIcon: 'cloud-lightning',
    nightIcon: 'cloud-lightning',
    dayColor: 'text-violet-500',
  },
  96: {
    label: 'Bouřka s krupobitím',
    dayIcon: 'cloud-lightning',
    nightIcon: 'cloud-lightning',
    dayColor: 'text-violet-600',
  },
  99: {
    label: 'Silná bouřka s krupobitím',
    dayIcon: 'cloud-lightning',
    nightIcon: 'cloud-lightning',
    dayColor: 'text-violet-700 dark:text-violet-400',
  },
};

export function getWeatherInfo(code: number, isDay = true): WeatherCodeInfo {
  const def = WMO_MAP[code];
  if (!def) {
    return {
      label: 'Neznámé počasí',
      icon: 'cloud',
      iconClassName: 'text-slate-400',
    };
  }

  const icon = isDay || !def.nightIcon ? def.dayIcon : def.nightIcon;
  const iconClassName =
    isDay || !def.nightColor ? def.dayColor : def.nightColor;

  let label = def.label;
  if (!isDay && code === 0) {
    label = 'Jasná noc';
  }

  return { label, icon, iconClassName };
}

export function getWeatherLabel(code: number, isDay = true): string {
  return getWeatherInfo(code, isDay).label;
}

export function getBackgroundMood(code: number, isDay: boolean): BackgroundMood {
  if (code >= 95) return 'storm';
  if (code === 45 || code === 48) return 'fog';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return isDay ? 'snow-day' : 'snow-night';
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return isDay ? 'rain-day' : 'rain-night';
  }
  if (code === 3) {
    return isDay ? 'cloudy-day' : 'cloudy-night';
  }
  if (code === 1 || code === 2) {
    if (!isDay) return 'clear-night';
    return code === 1 ? 'clear-day' : 'cloudy-day';
  }
  return isDay ? 'clear-day' : 'clear-night';
}
