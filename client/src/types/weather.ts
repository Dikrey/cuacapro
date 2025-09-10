export interface WeatherData {
  location: string;
  latitude: number;
  longitude: number;
  temperature: number;
  feelsLike?: number;
  humidity?: number;
  pressure?: number;
  windSpeed?: number;
  windDirection?: number;
  visibility?: number;
  uvIndex?: number;
  condition: string;
  conditionCode?: string;
  rainfall?: number;
  cloudCover?: number;
  timestamp?: Date;
  source?: string;
}

export interface HourlyForecast {
  time: Date;
  temperature: number;
  condition: string;
  chanceOfRain: number;
  icon?: string;
}

export interface DailyForecast {
  date: Date;
  temperatureHigh: number;
  temperatureLow: number;
  condition: string;
  chanceOfRain: number;
  description: string;
  icon?: string;
}

export interface WeatherAlert {
  id?: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'extreme';
  title: string;
  description: string;
  startTime?: Date;
  endTime?: Date;
  location?: string;
  isActive?: boolean;
}

export interface LocationSuggestion {
  name: string;
  country: string;
  region?: string;
  latitude?: number;
  longitude?: number;
}

export interface FavoriteLocation {
  id: string;
  location: string;
  latitude: number;
  longitude: number;
  timestamp: Date;
}

export interface WeatherCondition {
  code: string;
  name: string;
  icon: string;
  background: string;
}

export type WeatherBackground = 'sunny' | 'rainy' | 'night' | 'cloudy' | 'snowy';

export interface GeolocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}
