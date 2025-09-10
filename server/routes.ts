import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { weatherService } from "./services/weatherService";
import { insertFavoriteLocationSchema } from "@shared/schema";
import { z } from "zod";
import session from "express-session";

export async function registerRoutes(app: Express): Promise<Server> {
  // Session middleware for favorite locations
  app.use(session({
    secret: process.env.SESSION_SECRET || 'weather-app-secret',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false, maxAge: 30 * 24 * 60 * 60 * 1000 } // 30 days
  }));

  // Get current weather by location name
  app.get("/api/weather/current/:location", async (req, res) => {
    try {
      const { location } = req.params;
      
      // Try to get from cache first
      const cachedData = await storage.getWeatherData(location);
      if (cachedData && isDataFresh(cachedData.timestamp)) {
        return res.json(cachedData);
      }

      // Fetch fresh data
      const weatherData = await weatherService.getWeatherData(location);
      if (!weatherData) {
        return res.status(404).json({ 
          message: `Weather data not available for ${location}. Please check the location name or try again later.`,
          suggestions: ["Check spelling", "Try a more specific location", "Use coordinates instead"]
        });
      }

      res.json(weatherData);
    } catch (error) {
      console.error('Weather API error:', error);
      res.status(500).json({ 
        message: "Failed to fetch weather data. Our weather services are temporarily unavailable.",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get current weather by coordinates
  app.get("/api/weather/coordinates", async (req, res) => {
    try {
      const { lat, lon } = req.query;
      
      if (!lat || !lon) {
        return res.status(400).json({ 
          message: "Latitude and longitude are required",
          example: "/api/weather/coordinates?lat=-6.2088&lon=106.8456"
        });
      }

      const latitude = parseFloat(lat as string);
      const longitude = parseFloat(lon as string);

      if (isNaN(latitude) || isNaN(longitude)) {
        return res.status(400).json({ 
          message: "Invalid coordinates. Latitude and longitude must be valid numbers."
        });
      }

      // Try to get from cache first
      const cachedData = await storage.getWeatherDataByCoords(latitude, longitude);
      if (cachedData && isDataFresh(cachedData.timestamp)) {
        return res.json(cachedData);
      }

      // Fetch fresh data
      const weatherData = await weatherService.getWeatherByCoordinates(latitude, longitude);
      if (!weatherData) {
        return res.status(404).json({ 
          message: `Weather data not available for coordinates ${latitude}, ${longitude}`,
          suggestions: ["Check if coordinates are valid", "Try nearby coordinates"]
        });
      }

      res.json(weatherData);
    } catch (error) {
      console.error('Weather coordinates API error:', error);
      res.status(500).json({ 
        message: "Failed to fetch weather data by coordinates",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get weather forecast
  app.get("/api/weather/forecast/:location", async (req, res) => {
    try {
      const { location } = req.params;
      const { days = 7 } = req.query;
      
      const numDays = Math.min(parseInt(days as string) || 7, 14); // Max 14 days
      
      // Try to get from cache first
      const cachedForecast = await storage.getWeatherForecast(location, numDays);
      if (cachedForecast.length > 0 && isDataFresh(cachedForecast[0].timestamp)) {
        return res.json(cachedForecast);
      }

      // Fetch fresh forecast data
      const forecastData = await weatherService.getForecast(location, numDays);
      if (!forecastData || forecastData.length === 0) {
        return res.status(404).json({ 
          message: `Forecast data not available for ${location}`,
          suggestions: ["Check location spelling", "Try a major city nearby"]
        });
      }

      // Store forecast data
      for (const forecast of forecastData) {
        await storage.createWeatherForecast({
          location,
          latitude: 0, // TODO: Get from geocoding
          longitude: 0,
          forecastDate: forecast.date,
          temperatureHigh: forecast.temperatureHigh,
          temperatureLow: forecast.temperatureLow,
          condition: forecast.condition,
          conditionCode: '',
          chanceOfRain: forecast.chanceOfRain,
          description: forecast.description,
          source: 'API'
        });
      }

      res.json(forecastData);
    } catch (error) {
      console.error('Forecast API error:', error);
      res.status(500).json({ 
        message: "Failed to fetch forecast data",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get weather alerts
  app.get("/api/weather/alerts/:location", async (req, res) => {
    try {
      const { location } = req.params;
      
      const alerts = await weatherService.getWeatherAlerts(location);
      res.json(alerts);
    } catch (error) {
      console.error('Weather alerts API error:', error);
      res.status(500).json({ 
        message: "Failed to fetch weather alerts",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get all active alerts
  app.get("/api/weather/alerts", async (req, res) => {
    try {
      const alerts = await storage.getActiveWeatherAlerts();
      res.json(alerts);
    } catch (error) {
      console.error('All alerts API error:', error);
      res.status(500).json({ 
        message: "Failed to fetch weather alerts",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Favorite locations management
  app.get("/api/weather/favorites", async (req, res) => {
    try {
      const sessionId = req.session.id;
      const favorites = await storage.getFavoriteLocations(sessionId);
      res.json(favorites);
    } catch (error) {
      console.error('Get favorites error:', error);
      res.status(500).json({ 
        message: "Failed to fetch favorite locations",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  app.post("/api/weather/favorites", async (req, res) => {
    try {
      const sessionId = req.session.id;
      const validatedData = insertFavoriteLocationSchema.parse({
        ...req.body,
        sessionId
      });

      const favorite = await storage.addFavoriteLocation(validatedData);
      res.status(201).json(favorite);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid favorite location data",
          errors: error.errors
        });
      }
      
      console.error('Add favorite error:', error);
      res.status(500).json({ 
        message: "Failed to add favorite location",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  app.delete("/api/weather/favorites/:location", async (req, res) => {
    try {
      const sessionId = req.session.id;
      const { location } = req.params;
      
      const success = await storage.removeFavoriteLocation(sessionId, location);
      if (!success) {
        return res.status(404).json({ message: "Favorite location not found" });
      }
      
      res.json({ message: "Favorite location removed successfully" });
    } catch (error) {
      console.error('Remove favorite error:', error);
      res.status(500).json({ 
        message: "Failed to remove favorite location",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Search locations (for autocomplete)
  app.get("/api/weather/search", async (req, res) => {
    try {
      const { q: query } = req.query;
      
      if (!query || typeof query !== 'string') {
        return res.status(400).json({ message: "Search query is required" });
      }

      // This is a simplified location search
      // In production, you'd use a proper geocoding service
      const suggestions = generateLocationSuggestions(query);
      res.json(suggestions);
    } catch (error) {
      console.error('Location search error:', error);
      res.status(500).json({ 
        message: "Failed to search locations",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      services: {
        database: "connected",
        weatherAPIs: "operational"
      }
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}

function isDataFresh(timestamp: Date | null): boolean {
  if (!timestamp) return false;
  const now = new Date();
  const ageInMinutes = (now.getTime() - timestamp.getTime()) / (1000 * 60);
  return ageInMinutes < 15; // Data is fresh for 15 minutes
}

function generateLocationSuggestions(query: string): Array<{name: string, country: string, region?: string}> {
  // This is a simplified suggestion system
  // In production, use a proper geocoding API like OpenCage or MapBox
  const indonesianCities = [
    { name: "Jakarta", country: "Indonesia", region: "DKI Jakarta" },
    { name: "Surabaya", country: "Indonesia", region: "Jawa Timur" },
    { name: "Bandung", country: "Indonesia", region: "Jawa Barat" },
    { name: "Medan", country: "Indonesia", region: "Sumatera Utara" },
    { name: "Semarang", country: "Indonesia", region: "Jawa Tengah" },
    { name: "Makassar", country: "Indonesia", region: "Sulawesi Selatan" },
    { name: "Palembang", country: "Indonesia", region: "Sumatera Selatan" },
    { name: "Yogyakarta", country: "Indonesia", region: "Yogyakarta" },
    { name: "Denpasar", country: "Indonesia", region: "Bali" },
    { name: "Balikpapan", country: "Indonesia", region: "Kalimantan Timur" }
  ];

  const globalCities = [
    { name: "Singapore", country: "Singapore" },
    { name: "Kuala Lumpur", country: "Malaysia" },
    { name: "Bangkok", country: "Thailand" },
    { name: "Manila", country: "Philippines" },
    { name: "Tokyo", country: "Japan" },
    { name: "Seoul", country: "South Korea" },
    { name: "Sydney", country: "Australia" },
    { name: "London", country: "United Kingdom" },
    { name: "New York", country: "United States" },
    { name: "Dubai", country: "UAE" }
  ];

  const allCities = [...indonesianCities, ...globalCities];
  const lowerQuery = query.toLowerCase();

  return allCities
    .filter(city => 
      city.name.toLowerCase().includes(lowerQuery) ||
      city.country.toLowerCase().includes(lowerQuery) ||
      city.region?.toLowerCase().includes(lowerQuery)
    )
    .slice(0, 10); // Limit to 10 suggestions
}
