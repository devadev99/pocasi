import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudHail,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Snowflake,
  Sun,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { WeatherIconKind } from '../utils/weatherCodes';
import { getWeatherInfo } from '../utils/weatherCodes';

const ICON_COMPONENTS: Record<
  WeatherIconKind,
  ComponentType<{ size?: number | string; className?: string; strokeWidth?: number }>
> = {
  sun: Sun,
  moon: Moon,
  'cloud-sun': CloudSun,
  'cloud-moon': CloudMoon,
  cloud: Cloud,
  'cloud-fog': CloudFog,
  'cloud-drizzle': CloudDrizzle,
  'cloud-rain': CloudRain,
  'cloud-heavy-rain': CloudRain,
  'cloud-snow': CloudSnow,
  snowflake: Snowflake,
  'cloud-hail': CloudHail,
  'cloud-lightning': CloudLightning,
};

interface WeatherIconProps {
  code: number;
  isDay?: boolean;
  size?: number;
  className?: string;
  withAnimation?: boolean;
}

export function WeatherIcon({
  code,
  isDay = true,
  size = 32,
  className = '',
  withAnimation = false,
}: WeatherIconProps) {
  const info = getWeatherInfo(code, isDay);
  const Icon = ICON_COMPONENTS[info.icon] ?? Cloud;
  const strokeWidth = info.icon === 'cloud-heavy-rain' ? 2.3 : 1.8;

  return (
    <Icon
      size={size}
      strokeWidth={strokeWidth}
      aria-hidden="true"
      className={`${info.iconClassName} ${
        withAnimation ? 'animate-icon-float' : ''
      } ${className}`}
    />
  );
}
