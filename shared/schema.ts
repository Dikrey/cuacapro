import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const weatherData = pgTable("weather_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  location: text("location").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  temperature: real("temperature").notNull(),
  feelsLike: real("feels_like"),
  humidity: real("humidity"),
  pressure: real("pressure"),
  windSpeed: real("wind_speed"),
  windDirection: real("wind_direction"),
  visibility: real("visibility"),
  uvIndex: real("uv_index"),
  condition: text("condition").notNull(),
  conditionCode: text("condition_code"),
  rainfall: real("rainfall").default(0),
  cloudCover: real("cloud_cover"),
  source: text("source").notNull(), // BMKG, OpenWeatherMap, WeatherAPI
  timestamp: timestamp("timestamp").defaultNow(),
  isCurrentLocation: boolean("is_current_location").default(false),
});

export const weatherForecast = pgTable("weather_forecast", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  location: text("location").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  forecastDate: timestamp("forecast_date").notNull(),
  temperatureHigh: real("temperature_high").notNull(),
  temperatureLow: real("temperature_low").notNull(),
  condition: text("condition").notNull(),
  conditionCode: text("condition_code"),
  chanceOfRain: real("chance_of_rain"),
  description: text("description"),
  source: text("source").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const weatherAlerts = pgTable("weather_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  location: text("location").notNull(),
  alertType: text("alert_type").notNull(), // heavy_rain, storm, earthquake, etc.
  severity: text("severity").notNull(), // low, medium, high, extreme
  title: text("title").notNull(),
  description: text("description").notNull(),
  startTime: timestamp("start_time"),
  endTime: timestamp("end_time"),
  source: text("source").notNull(),
  isActive: boolean("is_active").default(true),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const favoriteLocations = pgTable("favorite_locations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: text("session_id").notNull(),
  location: text("location").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertWeatherDataSchema = createInsertSchema(weatherData).omit({
  id: true,
  timestamp: true,
});

export const insertWeatherForecastSchema = createInsertSchema(weatherForecast).omit({
  id: true,
  timestamp: true,
});

export const insertWeatherAlertSchema = createInsertSchema(weatherAlerts).omit({
  id: true,
  timestamp: true,
});

export const insertFavoriteLocationSchema = createInsertSchema(favoriteLocations).omit({
  id: true,
  timestamp: true,
});

export type WeatherData = typeof weatherData.$inferSelect;
export type InsertWeatherData = z.infer<typeof insertWeatherDataSchema>;
export type WeatherForecast = typeof weatherForecast.$inferSelect;
export type InsertWeatherForecast = z.infer<typeof insertWeatherForecastSchema>;
export type WeatherAlert = typeof weatherAlerts.$inferSelect;
export type InsertWeatherAlert = z.infer<typeof insertWeatherAlertSchema>;
export type FavoriteLocation = typeof favoriteLocations.$inferSelect;
export type InsertFavoriteLocation = z.infer<typeof insertFavoriteLocationSchema>;
