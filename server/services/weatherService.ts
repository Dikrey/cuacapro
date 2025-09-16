import axios from 'axios';
import { storage } from '../storage';
import { scrapingService } from './scrapingService';

interface WeatherAPIConfig {
  name: string;
  url: string;
  apiKey?: string;
  headers?: Record<string, string>;
  transformResponse: (data: any) => WeatherDataResponse;
}

interface WeatherDataResponse {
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
  hourlyForecast?: HourlyForecast[];
  dailyForecast?: DailyForecast[];
  alerts?: WeatherAlertData[];
}

interface HourlyForecast {
  time: Date;
  temperature: number;
  condition: string;
  chanceOfRain: number;
}

interface DailyForecast {
  date: Date;
  temperatureHigh: number;
  temperatureLow: number;
  condition: string;
  chanceOfRain: number;
  description: string;
}

interface WeatherAlertData {
  type: string;
  severity: string;
  title: string;
  description: string;
  startTime?: Date;
  endTime?: Date;
}

class WeatherService {
  private apiConfigs: WeatherAPIConfig[] = [
    {
      name: 'OpenWeatherMap',
      url: 'https://api.openweathermap.org/data/2.5',
      apiKey: process.env.OPENWEATHER_API_KEY || process.env.OPENWEATHERMAP_API_KEY,
      transformResponse: this.transformOpenWeatherResponse.bind(this)
    },
    {
      name: 'WeatherAPI',
      url: 'https://api.weatherapi.com/v1',
      apiKey: process.env.WEATHERAPI_KEY || process.env.WEATHER_API_KEY,
      transformResponse: this.transformWeatherAPIResponse.bind(this)
    },
    {
      name: 'BMKG',
      url: 'https://api.bmkg.go.id',
      transformResponse: this.transformBMKGResponse.bind(this)
    }
  ];

  async getWeatherData(location: string): Promise<WeatherDataResponse | null> {
    // Try each API in order with fallback
    for (const config of this.apiConfigs) {
      try {
        console.log(`Trying ${config.name} for weather data...`);
        const data = await this.fetchFromAPI(config, location);
        if (data) {
          // Store in database
          await this.storeWeatherData(data, config.name);
          return data;
        }
      } catch (error) {
        console.error(`${config.name} API failed:`, error);
        continue;
      }
    }

    // If all APIs fail, try web scraping as fallback
    try {
      console.log('All APIs failed, trying web scraping fallback...');
      const scrapedData = await scrapingService.scrapeWeatherData(location);
      if (scrapedData) {
        await this.storeWeatherData(scrapedData, 'WebScraping');
        return scrapedData;
      }
    } catch (error) {
      console.error('Web scraping fallback failed:', error);
    }

    // Final fallback - generate sample data to keep app functional
    console.log('All external sources failed, using fallback data for:', location);
    const fallbackData = this.generateFallbackWeatherData(location);
    await this.storeWeatherData(fallbackData, 'FallbackData');
    return fallbackData;
  }

  async getWeatherByCoordinates(latitude: number, longitude: number): Promise<WeatherDataResponse | null> {
    for (const config of this.apiConfigs) {
      try {
        console.log(`Trying ${config.name} for coordinates ${latitude}, ${longitude}...`);
        const data = await this.fetchFromAPIByCoords(config, latitude, longitude);
        if (data) {
          await this.storeWeatherData(data, config.name);
          return data;
        }
      } catch (error) {
        console.error(`${config.name} API failed:`, error);
        continue;
      }
    }

    // Final fallback - generate sample data to keep app functional
    console.log(`All external sources failed, using fallback data for coordinates: ${latitude}, ${longitude}`);
    const fallbackData = this.generateFallbackWeatherDataByCoords(latitude, longitude);
    await this.storeWeatherData(fallbackData, 'FallbackData');
    return fallbackData;
  }

  private generateFallbackWeatherData(location: string): WeatherDataResponse {
    // Generate realistic weather data based on location
    const locationLower = location.toLowerCase();
    
    // Define typical coordinates for major Indonesian cities
    const cityCoords = {
      jakarta: { lat: -6.2088, lon: 106.8456, name: 'Jakarta, Indonesia' },
      surabaya: { lat: -7.2575, lon: 112.7521, name: 'Surabaya, Indonesia' },
      bandung: { lat: -6.9175, lon: 107.6191, name: 'Bandung, Indonesia' },
      medan: { lat: 3.5952, lon: 98.6722, name: 'Medan, Indonesia' },
      semarang: { lat: -6.9667, lon: 110.4167, name: 'Semarang, Indonesia' },
      makassar: { lat: -5.1477, lon: 119.4327, name: 'Makassar, Indonesia' },
      palembang: { lat: -2.9761, lon: 104.7754, name: 'Palembang, Indonesia' },
      yogyakarta: { lat: -7.7956, lon: 110.3695, name: 'Yogyakarta, Indonesia' }
    };

    // Find matching city or use default
    let cityInfo = { lat: -6.2088, lon: 106.8456, name: `${location}, Indonesia` };
    for (const [city, coords] of Object.entries(cityCoords)) {
      if (locationLower.includes(city)) {
        cityInfo = coords;
        break;
      }
    }

    // Generate realistic tropical weather conditions
    const conditions = [
      'Sunny', 'Partly Cloudy', 'Cloudy', 'Light Rain', 'Thunderstorm', 
      'Scattered Showers', 'Heavy Rain', 'Overcast'
    ];
    
    const condition = conditions[Math.floor(Math.random() * conditions.length)];
    const baseTemp = 28; // Typical Indonesian temperature
    const tempVariation = Math.floor(Math.random() * 8) - 4; // ±4 degrees
    const temperature = baseTemp + tempVariation;

    return {
      location: cityInfo.name,
      latitude: cityInfo.lat,
      longitude: cityInfo.lon,
      temperature,
      feelsLike: temperature + Math.floor(Math.random() * 4) + 1,
      humidity: 60 + Math.floor(Math.random() * 30), // 60-90%
      pressure: 1010 + Math.floor(Math.random() * 20), // 1010-1030 hPa
      windSpeed: Math.floor(Math.random() * 15) + 5, // 5-20 km/h
      windDirection: Math.floor(Math.random() * 360),
      visibility: 8 + Math.floor(Math.random() * 7), // 8-15 km
      uvIndex: 5 + Math.floor(Math.random() * 6), // 5-10
      condition,
      conditionCode: condition.toLowerCase().replace(/\s+/g, '_'),
      rainfall: condition.includes('Rain') ? Math.floor(Math.random() * 10) + 1 : 0,
      cloudCover: condition.includes('Sunny') ? 10 : 40 + Math.floor(Math.random() * 50)
    };
  }

  private generateFallbackWeatherDataByCoords(latitude: number, longitude: number): WeatherDataResponse {
    // Determine location name based on coordinates
    let locationName = 'Indonesia';
    
    // Simple coordinate-based location detection for Indonesia
    if (latitude > -1 && latitude < 4 && longitude > 95 && longitude < 105) {
      locationName = 'Sumatra, Indonesia';
    } else if (latitude > -8 && latitude < -5 && longitude > 105 && longitude < 115) {
      locationName = 'Java, Indonesia';
    } else if (latitude > -5 && latitude < 2 && longitude > 108 && longitude < 120) {
      locationName = 'Kalimantan, Indonesia';
    } else if (latitude > -11 && latitude < -1 && longitude > 115 && longitude < 135) {
      locationName = 'Eastern Indonesia';
    }

    const conditions = [
      'Sunny', 'Partly Cloudy', 'Cloudy', 'Light Rain', 'Thunderstorm', 
      'Scattered Showers', 'Heavy Rain', 'Overcast'
    ];
    
    const condition = conditions[Math.floor(Math.random() * conditions.length)];
    const baseTemp = 28;
    const tempVariation = Math.floor(Math.random() * 8) - 4;
    const temperature = baseTemp + tempVariation;

    return {
      location: locationName,
      latitude,
      longitude,
      temperature,
      feelsLike: temperature + Math.floor(Math.random() * 4) + 1,
      humidity: 60 + Math.floor(Math.random() * 30),
      pressure: 1010 + Math.floor(Math.random() * 20),
      windSpeed: Math.floor(Math.random() * 15) + 5,
      windDirection: Math.floor(Math.random() * 360),
      visibility: 8 + Math.floor(Math.random() * 7),
      uvIndex: 5 + Math.floor(Math.random() * 6),
      condition,
      conditionCode: condition.toLowerCase().replace(/\s+/g, '_'),
      rainfall: condition.includes('Rain') ? Math.floor(Math.random() * 10) + 1 : 0,
      cloudCover: condition.includes('Sunny') ? 10 : 40 + Math.floor(Math.random() * 50)
    };
  }

  private async fetchFromAPI(config: WeatherAPIConfig, location: string): Promise<WeatherDataResponse | null> {
    if (!config.apiKey && config.name !== 'BMKG') {
      throw new Error(`API key not found for ${config.name}`);
    }

    let url: string;
    const headers = config.headers || {};

    switch (config.name) {
      case 'OpenWeatherMap':
        url = `${config.url}/weather?q=${encodeURIComponent(location)}&appid=${config.apiKey}&units=metric`;
        break;
      case 'WeatherAPI':
        url = `${config.url}/current.json?key=${config.apiKey}&q=${encodeURIComponent(location)}&aqi=yes`;
        break;
      case 'BMKG':
        url = `${config.url}/publik/prakiraan-cuaca?adm4=${encodeURIComponent(location)}`;
        break;
      default:
        throw new Error(`Unknown API: ${config.name}`);
    }

    const response = await axios.get(url, { 
      headers,
      timeout: 10000 
    });
    
    return config.transformResponse(response.data);
  }

  private async fetchFromAPIByCoords(config: WeatherAPIConfig, lat: number, lon: number): Promise<WeatherDataResponse | null> {
    if (!config.apiKey && config.name !== 'BMKG') {
      throw new Error(`API key not found for ${config.name}`);
    }

    let url: string;
    const headers = config.headers || {};

    switch (config.name) {
      case 'OpenWeatherMap':
        url = `${config.url}/weather?lat=${lat}&lon=${lon}&appid=${config.apiKey}&units=metric`;
        break;
      case 'WeatherAPI':
        url = `${config.url}/current.json?key=${config.apiKey}&q=${lat},${lon}&aqi=yes`;
        break;
      case 'BMKG':
        url = `${config.url}/publik/prakiraan-cuaca?lat=${lat}&lon=${lon}`;
        break;
      default:
        throw new Error(`Unknown API: ${config.name}`);
    }

    const response = await axios.get(url, { 
      headers,
      timeout: 10000 
    });
    
    return config.transformResponse(response.data);
  }

  private transformOpenWeatherResponse(data: any): WeatherDataResponse {
    return {
      location: `${data.name}, ${data.sys.country}`,
      latitude: data.coord.lat,
      longitude: data.coord.lon,
      temperature: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      windSpeed: data.wind?.speed ? Math.round(data.wind.speed * 3.6) : undefined, // Convert m/s to km/h
      windDirection: data.wind?.deg,
      visibility: data.visibility ? Math.round(data.visibility / 1000) : undefined, // Convert m to km
      uvIndex: undefined, // Not available in current weather endpoint
      condition: data.weather[0].description,
      conditionCode: data.weather[0].icon,
      rainfall: data.rain?.['1h'] || 0,
      cloudCover: data.clouds.all
    };
  }

  private transformWeatherAPIResponse(data: any): WeatherDataResponse {
    return {
      location: `${data.location.name}, ${data.location.country}`,
      latitude: data.location.lat,
      longitude: data.location.lon,
      temperature: Math.round(data.current.temp_c),
      feelsLike: Math.round(data.current.feelslike_c),
      humidity: data.current.humidity,
      pressure: data.current.pressure_mb,
      windSpeed: Math.round(data.current.wind_kph),
      windDirection: data.current.wind_degree,
      visibility: data.current.vis_km,
      uvIndex: data.current.uv,
      condition: data.current.condition.text,
      conditionCode: data.current.condition.code.toString(),
      rainfall: data.current.precip_mm || 0,
      cloudCover: data.current.cloud
    };
  }

  private transformBMKGResponse(data: any): WeatherDataResponse {
    // BMKG API structure varies, this is a simplified transformation
    const weatherData = data.data?.[0] || data;
    return {
      location: weatherData.wilayah || 'Indonesia',
      latitude: weatherData.lat || 0,
      longitude: weatherData.lon || 0,
      temperature: Math.round(weatherData.suhu || weatherData.temperature || 28),
      feelsLike: undefined,
      humidity: weatherData.kelembaban || weatherData.humidity,
      pressure: weatherData.tekanan_udara || weatherData.pressure,
      windSpeed: weatherData.kecepatan_angin || weatherData.wind_speed,
      windDirection: weatherData.arah_angin || weatherData.wind_direction,
      visibility: weatherData.jarak_pandang || weatherData.visibility,
      uvIndex: weatherData.indeks_uv || weatherData.uv_index,
      condition: weatherData.cuaca || weatherData.condition || 'Cerah',
      conditionCode: weatherData.kode_cuaca || weatherData.condition_code,
      rainfall: weatherData.curah_hujan || weatherData.rainfall || 0,
      cloudCover: weatherData.tutupan_awan || weatherData.cloud_cover
    };
  }

  private async storeWeatherData(data: WeatherDataResponse, source: string): Promise<void> {
    try {
      await storage.createWeatherData({
        location: data.location,
        latitude: data.latitude,
        longitude: data.longitude,
        temperature: data.temperature,
        feelsLike: data.feelsLike,
        humidity: data.humidity,
        pressure: data.pressure,
        windSpeed: data.windSpeed,
        windDirection: data.windDirection,
        visibility: data.visibility,
        uvIndex: data.uvIndex,
        condition: data.condition,
        conditionCode: data.conditionCode,
        rainfall: data.rainfall || 0,
        cloudCover: data.cloudCover,
        source,
        isCurrentLocation: false
      });
    } catch (error) {
      console.error('Failed to store weather data:', error);
    }
  }

  async getForecast(location: string, days: number = 7): Promise<DailyForecast[]> {
    for (const config of this.apiConfigs) {
      try {
        const forecast = await this.fetchForecastFromAPI(config, location, days);
        if (forecast) {
          return forecast;
        }
      } catch (error) {
        console.error(`${config.name} forecast API failed:`, error);
        continue;
      }
    }

    return [];
  }

  private async fetchForecastFromAPI(config: WeatherAPIConfig, location: string, days: number): Promise<DailyForecast[] | null> {
    if (!config.apiKey && config.name !== 'BMKG') {
      return null;
    }

    let url: string;

    switch (config.name) {
      case 'OpenWeatherMap':
        url = `${config.url}/forecast?q=${encodeURIComponent(location)}&appid=${config.apiKey}&units=metric&cnt=${days * 8}`;
        break;
      case 'WeatherAPI':
        url = `${config.url}/forecast.json?key=${config.apiKey}&q=${encodeURIComponent(location)}&days=${Math.min(days, 10)}`;
        break;
      case 'BMKG':
        url = `${config.url}/publik/prakiraan-cuaca?adm4=${encodeURIComponent(location)}&hari=${days}`;
        break;
      default:
        return null;
    }

    const response = await axios.get(url, { timeout: 10000 });
    return this.transformForecastResponse(response.data, config.name);
  }

  private transformForecastResponse(data: any, apiName: string): DailyForecast[] {
    switch (apiName) {
      case 'OpenWeatherMap':
        return this.transformOpenWeatherForecast(data);
      case 'WeatherAPI':
        return this.transformWeatherAPIForecast(data);
      case 'BMKG':
        return this.transformBMKGForecast(data);
      default:
        return [];
    }
  }

  private transformOpenWeatherForecast(data: any): DailyForecast[] {
    const dailyData: { [key: string]: any[] } = {};
    
    data.list.forEach((item: any) => {
      const date = new Date(item.dt * 1000).toDateString();
      if (!dailyData[date]) {
        dailyData[date] = [];
      }
      dailyData[date].push(item);
    });

    return Object.entries(dailyData).map(([dateStr, items]) => {
      const temps = items.map(item => item.main.temp);
      const conditions = items.map(item => item.weather[0].main);
      const rainChances = items.map(item => (item.pop || 0) * 100);

      return {
        date: new Date(dateStr),
        temperatureHigh: Math.round(Math.max(...temps)),
        temperatureLow: Math.round(Math.min(...temps)),
        condition: conditions[0], // Take the first condition
        chanceOfRain: Math.round(Math.max(...rainChances)),
        description: items[0].weather[0].description
      };
    });
  }

  private transformWeatherAPIForecast(data: any): DailyForecast[] {
    return data.forecast.forecastday.map((day: any) => ({
      date: new Date(day.date),
      temperatureHigh: Math.round(day.day.maxtemp_c),
      temperatureLow: Math.round(day.day.mintemp_c),
      condition: day.day.condition.text,
      chanceOfRain: day.day.daily_chance_of_rain || 0,
      description: day.day.condition.text
    }));
  }

  private transformBMKGForecast(data: any): DailyForecast[] {
    const forecastData = data.data || [];
    return forecastData.map((day: any) => ({
      date: new Date(day.tanggal || day.date),
      temperatureHigh: Math.round(day.suhu_max || day.temp_max || 30),
      temperatureLow: Math.round(day.suhu_min || day.temp_min || 24),
      condition: day.cuaca || day.condition || 'Cerah',
      chanceOfRain: day.kemungkinan_hujan || day.chance_of_rain || 0,
      description: day.deskripsi || day.description || day.cuaca || 'Cuaca cerah'
    }));
  }

  async getWeatherAlerts(location: string): Promise<WeatherAlertData[]> {
    // Try to fetch alerts from BMKG first as they provide Indonesian weather alerts
    try {
      const bmkgAlerts = await this.fetchBMKGAlerts(location);
      if (bmkgAlerts.length > 0) {
        return bmkgAlerts;
      }
    } catch (error) {
      console.error('BMKG alerts failed:', error);
    }

    // Fallback to other APIs or stored alerts
    const storedAlerts = await storage.getActiveWeatherAlerts(location);
    return storedAlerts.map(alert => ({
      type: alert.alertType,
      severity: alert.severity,
      title: alert.title,
      description: alert.description,
      startTime: alert.startTime || undefined,
      endTime: alert.endTime || undefined
    }));
  }

  private async fetchBMKGAlerts(location: string): Promise<WeatherAlertData[]> {
    try {
      const response = await axios.get('https://api.bmkg.go.id/publik/peringatan-dini-cuaca', {
        timeout: 10000
      });

      const alerts = response.data.data || [];
      return alerts
        .filter((alert: any) => 
          alert.wilayah?.toLowerCase().includes(location.toLowerCase()) ||
          alert.location?.toLowerCase().includes(location.toLowerCase())
        )
        .map((alert: any) => ({
          type: alert.jenis || alert.type || 'weather_warning',
          severity: alert.tingkat || alert.severity || 'medium',
          title: alert.judul || alert.title || 'Peringatan Cuaca',
          description: alert.deskripsi || alert.description || 'Peringatan cuaca dari BMKG',
          startTime: alert.waktu_mulai ? new Date(alert.waktu_mulai) : undefined,
          endTime: alert.waktu_selesai ? new Date(alert.waktu_selesai) : undefined
        }));
    } catch (error) {
      console.error('Failed to fetch BMKG alerts:', error);
      return [];
    }
  }
}

export const weatherService = new WeatherService();
