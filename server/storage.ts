import { type WeatherData, type InsertWeatherData, type WeatherForecast, type InsertWeatherForecast, type WeatherAlert, type InsertWeatherAlert, type FavoriteLocation, type InsertFavoriteLocation } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Weather Data
  getWeatherData(location: string): Promise<WeatherData | undefined>;
  getWeatherDataByCoords(latitude: number, longitude: number): Promise<WeatherData | undefined>;
  createWeatherData(data: InsertWeatherData): Promise<WeatherData>;
  updateWeatherData(location: string, data: Partial<InsertWeatherData>): Promise<WeatherData | undefined>;

  // Weather Forecast
  getWeatherForecast(location: string, days?: number): Promise<WeatherForecast[]>;
  createWeatherForecast(forecast: InsertWeatherForecast): Promise<WeatherForecast>;
  
  // Weather Alerts
  getActiveWeatherAlerts(location?: string): Promise<WeatherAlert[]>;
  createWeatherAlert(alert: InsertWeatherAlert): Promise<WeatherAlert>;
  deactivateWeatherAlert(id: string): Promise<boolean>;

  // Favorite Locations
  getFavoriteLocations(sessionId: string): Promise<FavoriteLocation[]>;
  addFavoriteLocation(favorite: InsertFavoriteLocation): Promise<FavoriteLocation>;
  removeFavoriteLocation(sessionId: string, location: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private weatherData: Map<string, WeatherData>;
  private weatherForecasts: Map<string, WeatherForecast[]>;
  private weatherAlerts: Map<string, WeatherAlert>;
  private favoriteLocations: Map<string, FavoriteLocation[]>;

  constructor() {
    this.weatherData = new Map();
    this.weatherForecasts = new Map();
    this.weatherAlerts = new Map();
    this.favoriteLocations = new Map();
  }

  async getWeatherData(location: string): Promise<WeatherData | undefined> {
    return Array.from(this.weatherData.values()).find(
      (data) => data.location.toLowerCase() === location.toLowerCase()
    );
  }

  async getWeatherDataByCoords(latitude: number, longitude: number): Promise<WeatherData | undefined> {
    return Array.from(this.weatherData.values()).find(
      (data) => Math.abs(data.latitude - latitude) < 0.01 && Math.abs(data.longitude - longitude) < 0.01
    );
  }

  async createWeatherData(insertData: InsertWeatherData): Promise<WeatherData> {
    const id = randomUUID();
    const data: WeatherData = { 
      ...insertData, 
      id, 
      timestamp: new Date(),
      visibility: insertData.visibility ?? null,
      uvIndex: insertData.uvIndex ?? null,
      windDirection: insertData.windDirection ?? null,
      cloudCover: insertData.cloudCover ?? null,
      feelsLike: insertData.feelsLike ?? null,
      humidity: insertData.humidity ?? null,
      pressure: insertData.pressure ?? null,
      windSpeed: insertData.windSpeed ?? null,
      conditionCode: insertData.conditionCode ?? null,
      isCurrentLocation: insertData.isCurrentLocation ?? false
    };
    this.weatherData.set(id, data);
    return data;
  }

  async updateWeatherData(location: string, updateData: Partial<InsertWeatherData>): Promise<WeatherData | undefined> {
    const existing = await this.getWeatherData(location);
    if (existing) {
      const updated: WeatherData = { ...existing, ...updateData, timestamp: new Date() };
      this.weatherData.set(existing.id, updated);
      return updated;
    }
    return undefined;
  }

  async getWeatherForecast(location: string, days: number = 7): Promise<WeatherForecast[]> {
    const forecasts = this.weatherForecasts.get(location.toLowerCase()) || [];
    return forecasts.slice(0, days);
  }

  async createWeatherForecast(insertForecast: InsertWeatherForecast): Promise<WeatherForecast> {
    const id = randomUUID();
    const forecast: WeatherForecast = { 
      ...insertForecast, 
      id, 
      timestamp: new Date(),
      conditionCode: insertForecast.conditionCode ?? null,
      description: insertForecast.description ?? null,
      chanceOfRain: insertForecast.chanceOfRain ?? null
    };
    
    const locationKey = insertForecast.location.toLowerCase();
    const existing = this.weatherForecasts.get(locationKey) || [];
    existing.push(forecast);
    this.weatherForecasts.set(locationKey, existing.sort((a, b) => 
      new Date(a.forecastDate).getTime() - new Date(b.forecastDate).getTime()
    ));
    
    return forecast;
  }

  async getActiveWeatherAlerts(location?: string): Promise<WeatherAlert[]> {
    const alerts = Array.from(this.weatherAlerts.values()).filter(alert => alert.isActive);
    if (location) {
      return alerts.filter(alert => alert.location.toLowerCase().includes(location.toLowerCase()));
    }
    return alerts;
  }

  async createWeatherAlert(insertAlert: InsertWeatherAlert): Promise<WeatherAlert> {
    const id = randomUUID();
    const alert: WeatherAlert = { 
      ...insertAlert, 
      id, 
      timestamp: new Date()
    };
    this.weatherAlerts.set(id, alert);
    return alert;
  }

  async deactivateWeatherAlert(id: string): Promise<boolean> {
    const alert = this.weatherAlerts.get(id);
    if (alert) {
      alert.isActive = false;
      this.weatherAlerts.set(id, alert);
      return true;
    }
    return false;
  }

  async getFavoriteLocations(sessionId: string): Promise<FavoriteLocation[]> {
    return this.favoriteLocations.get(sessionId) || [];
  }

  async addFavoriteLocation(insertFavorite: InsertFavoriteLocation): Promise<FavoriteLocation> {
    const id = randomUUID();
    const favorite: FavoriteLocation = { 
      ...insertFavorite, 
      id, 
      timestamp: new Date()
    };
    
    const existing = this.favoriteLocations.get(insertFavorite.sessionId) || [];
    existing.push(favorite);
    this.favoriteLocations.set(insertFavorite.sessionId, existing);
    
    return favorite;
  }

  async removeFavoriteLocation(sessionId: string, location: string): Promise<boolean> {
    const favorites = this.favoriteLocations.get(sessionId) || [];
    const filtered = favorites.filter(fav => fav.location.toLowerCase() !== location.toLowerCase());
    this.favoriteLocations.set(sessionId, filtered);
    return filtered.length < favorites.length;
  }
}

export const storage = new MemStorage();
