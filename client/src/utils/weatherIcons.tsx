import { 
  Sun, 
  Cloud, 
  CloudRain, 
  CloudSnow, 
  CloudLightning, 
  CloudDrizzle,
  Sunset,
  Moon,
  CloudMoon,
  Zap,
  Eye,
  Wind,
  Thermometer,
  Droplets,
  Gauge,
  MapPin,
  Calendar
} from 'lucide-react';

export const weatherIcons = {
  // Day conditions
  'clear-day': Sun,
  'sunny': Sun,
  'fair': Sun,
  
  // Cloudy conditions
  'partly-cloudy-day': Cloud,
  'cloudy': Cloud,
  'overcast': Cloud,
  'fog': Cloud,
  'hazy': Cloud,
  
  // Night conditions
  'clear-night': Moon,
  'partly-cloudy-night': CloudMoon,
  
  // Rain conditions
  'rain': CloudRain,
  'light-rain': CloudDrizzle,
  'heavy-rain': CloudRain,
  'drizzle': CloudDrizzle,
  'showers': CloudRain,
  
  // Storm conditions
  'thunderstorm': CloudLightning,
  'lightning': Zap,
  'storm': CloudLightning,
  
  // Snow conditions
  'snow': CloudSnow,
  'light-snow': CloudSnow,
  'heavy-snow': CloudSnow,
  'sleet': CloudSnow,
  
  // Sunset/Sunrise
  'sunset': Sunset,
  'sunrise': Sunset,
  
  // Default fallback
  'default': Cloud,
};

export const weatherConditionMap: Record<string, string> = {
  // English conditions
  'clear': 'clear-day',
  'sunny': 'sunny',
  'fair': 'fair',
  'partly cloudy': 'partly-cloudy-day',
  'cloudy': 'cloudy',
  'overcast': 'overcast',
  'fog': 'fog',
  'foggy': 'fog',
  'hazy': 'hazy',
  'mist': 'fog',
  'rain': 'rain',
  'light rain': 'light-rain',
  'heavy rain': 'heavy-rain',
  'drizzle': 'drizzle',
  'shower': 'showers',
  'thunderstorm': 'thunderstorm',
  'lightning': 'lightning',
  'storm': 'storm',
  'snow': 'snow',
  'light snow': 'light-snow',
  'heavy snow': 'heavy-snow',
  'sleet': 'sleet',
  
  // Indonesian conditions
  'cerah': 'clear-day',
  'berawan': 'partly-cloudy-day',
  'mendung': 'cloudy',
  'hujan ringan': 'light-rain',
  'hujan': 'rain',
  'hujan lebat': 'heavy-rain',
  'petir': 'thunderstorm',
  'badai': 'storm',
  'kabut': 'fog',
  'berkabut': 'fog',
  'gerimis': 'drizzle',
  'salju': 'snow',
  'cerah berawan': 'partly-cloudy-day',
  'berawan tebal': 'overcast',
};

export function getWeatherIcon(condition: string, isNight: boolean = false): React.ComponentType<any> {
  const normalizedCondition = condition.toLowerCase().trim();
  
  // Handle night conditions
  if (isNight) {
    if (normalizedCondition.includes('clear') || normalizedCondition.includes('cerah')) {
      return weatherIcons['clear-night'];
    }
    if (normalizedCondition.includes('partly') || normalizedCondition.includes('berawan')) {
      return weatherIcons['partly-cloudy-night'];
    }
  }
  
  // Find matching condition
  for (const [key, iconKey] of Object.entries(weatherConditionMap)) {
    if (normalizedCondition.includes(key)) {
      return weatherIcons[iconKey as keyof typeof weatherIcons];
    }
  }
  
  // Fallback to default
  return weatherIcons.default;
}

export function getWeatherIconByCode(code: string | number, isNight: boolean = false): React.ComponentType<any> {
  // OpenWeatherMap icon codes
  const codeStr = String(code);
  
  // Day icons
  if (codeStr === '01d' || codeStr === '800') return weatherIcons.sunny;
  if (codeStr === '02d' || codeStr === '801') return weatherIcons['partly-cloudy-day'];
  if (codeStr === '03d' || codeStr === '802') return weatherIcons.cloudy;
  if (codeStr === '04d' || codeStr === '803' || codeStr === '804') return weatherIcons.overcast;
  
  // Night icons
  if (codeStr === '01n') return weatherIcons['clear-night'];
  if (codeStr === '02n') return weatherIcons['partly-cloudy-night'];
  
  // Rain
  if (codeStr === '09d' || codeStr === '09n' || codeStr === '520' || codeStr === '521') return weatherIcons.showers;
  if (codeStr === '10d' || codeStr === '10n' || codeStr === '500' || codeStr === '501') return weatherIcons.rain;
  if (codeStr === '502' || codeStr === '503' || codeStr === '504') return weatherIcons['heavy-rain'];
  
  // Thunderstorm
  if (codeStr === '11d' || codeStr === '11n' || codeStr.startsWith('2')) return weatherIcons.thunderstorm;
  
  // Snow
  if (codeStr === '13d' || codeStr === '13n' || codeStr.startsWith('6')) return weatherIcons.snow;
  
  // Atmosphere (fog, mist, etc.)
  if (codeStr === '50d' || codeStr === '50n' || codeStr.startsWith('7')) return weatherIcons.fog;
  
  return weatherIcons.default;
}

export const weatherBackgroundMap: Record<string, string> = {
  'clear-day': 'weather-bg-sunny',
  'sunny': 'weather-bg-sunny',
  'fair': 'weather-bg-sunny',
  'clear-night': 'weather-bg-night',
  'partly-cloudy-day': 'weather-bg-cloudy',
  'partly-cloudy-night': 'weather-bg-night',
  'cloudy': 'weather-bg-cloudy',
  'overcast': 'weather-bg-cloudy',
  'fog': 'weather-bg-cloudy',
  'rain': 'weather-bg-rainy',
  'light-rain': 'weather-bg-rainy',
  'heavy-rain': 'weather-bg-rainy',
  'drizzle': 'weather-bg-rainy',
  'showers': 'weather-bg-rainy',
  'thunderstorm': 'weather-bg-rainy',
  'storm': 'weather-bg-rainy',
  'snow': 'weather-bg-snowy',
  'light-snow': 'weather-bg-snowy',
  'heavy-snow': 'weather-bg-snowy',
  'default': 'weather-bg-sunny',
};

export function getWeatherBackground(condition: string, isNight: boolean = false): string {
  const normalizedCondition = condition.toLowerCase().trim();
  
  // Handle night conditions
  if (isNight) {
    return 'weather-bg-night';
  }
  
  // Find matching condition background
  for (const [key, backgroundClass] of Object.entries(weatherConditionMap)) {
    if (normalizedCondition.includes(key)) {
      return weatherBackgroundMap[backgroundClass] || 'weather-bg-sunny';
    }
  }
  
  return 'weather-bg-sunny';
}

// Utility icons for weather details
export const weatherDetailIcons = {
  temperature: Thermometer,
  humidity: Droplets,
  pressure: Gauge,
  wind: Wind,
  visibility: Eye,
  uv: Sun,
  rainfall: CloudRain,
  location: MapPin,
  date: Calendar,
};
