import axios from 'axios';
import * as cheerio from 'cheerio';

interface ScrapedWeatherData {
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
}

class ScrapingService {
  private sources = [
    {
      name: 'Weather.com',
      scraper: this.scrapeWeatherCom.bind(this)
    },
    {
      name: 'AccuWeather',
      scraper: this.scrapeAccuWeather.bind(this)
    },
    {
      name: 'BMKG Web',
      scraper: this.scrapeBMKGWeb.bind(this)
    }
  ];

  async scrapeWeatherData(location: string): Promise<ScrapedWeatherData | null> {
    for (const source of this.sources) {
      try {
        console.log(`Scraping ${source.name} for ${location}...`);
        const data = await source.scraper(location);
        if (data) {
          return data;
        }
      } catch (error) {
        console.error(`Scraping ${source.name} failed:`, error);
        continue;
      }
    }

    return null;
  }

  private async scrapeWeatherCom(location: string): Promise<ScrapedWeatherData | null> {
    try {
      const searchUrl = `https://weather.com/search/enhancedlocalsearch?where=${encodeURIComponent(location)}`;
      const searchResponse = await axios.get(searchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        },
        timeout: 15000
      });

      // Parse search results to get the weather URL
      const searchData = searchResponse.data;
      if (!searchData.locations || searchData.locations.length === 0) {
        return null;
      }

      const firstLocation = searchData.locations[0];
      const weatherUrl = `https://weather.com/weather/today/l/${firstLocation.placeId}`;

      const response = await axios.get(weatherUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        },
        timeout: 15000
      });

      const $ = cheerio.load(response.data);

      const temperature = this.extractNumber($('[data-testid="TemperatureValue"]').first().text());
      const condition = $('[data-testid="wxPhrase"]').first().text().trim();
      const feelsLike = this.extractNumber($('[data-testid="FeelsLikeValue"]').first().text());
      
      // Extract additional details
      const humidity = this.extractNumber($('[data-testid="HumidityValue"]').text());
      const windSpeed = this.extractNumber($('[data-testid="WindValue"]').text());
      const pressure = this.extractNumber($('[data-testid="PressureValue"]').text());
      const visibility = this.extractNumber($('[data-testid="VisibilityValue"]').text());
      const uvIndex = this.extractNumber($('[data-testid="UVIndexValue"]').text());

      if (temperature !== null && condition) {
        return {
          location: firstLocation.displayName || location,
          latitude: firstLocation.latitude || 0,
          longitude: firstLocation.longitude || 0,
          temperature,
          feelsLike,
          condition,
          humidity,
          windSpeed,
          pressure,
          visibility,
          uvIndex,
          rainfall: 0,
          cloudCover: undefined
        };
      }

      return null;
    } catch (error) {
      console.error('Weather.com scraping failed:', error);
      return null;
    }
  }

  private async scrapeAccuWeather(location: string): Promise<ScrapedWeatherData | null> {
    try {
      const searchUrl = `https://www.accuweather.com/en/search-locations?query=${encodeURIComponent(location)}`;
      const response = await axios.get(searchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        },
        timeout: 15000
      });

      const $ = cheerio.load(response.data);
      
      // AccuWeather uses different selectors, this is a simplified version
      const temperature = this.extractNumber($('.temp').first().text());
      const condition = $('.phrase').first().text().trim();
      const feelsLike = this.extractNumber($('.feels-like .temp').text());

      if (temperature !== null && condition) {
        return {
          location: location,
          latitude: 0,
          longitude: 0,
          temperature,
          feelsLike,
          condition,
          rainfall: 0
        };
      }

      return null;
    } catch (error) {
      console.error('AccuWeather scraping failed:', error);
      return null;
    }
  }

  private async scrapeBMKGWeb(location: string): Promise<ScrapedWeatherData | null> {
    try {
      const response = await axios.get('https://www.bmkg.go.id/cuaca/prakiraan-cuaca.bmkg', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        },
        timeout: 15000
      });

      const $ = cheerio.load(response.data);

      // Look for weather data tables or cards related to the location
      const weatherRows = $('table tr, .weather-card').toArray();
      
      for (const row of weatherRows) {
        const rowText = $(row).text().toLowerCase();
        if (rowText.includes(location.toLowerCase())) {
          const temperature = this.extractNumber($(row).find('.temp, .temperature').text()) || 
                             this.extractTemperatureFromText($(row).text());
          const condition = this.extractConditionFromBMKG($(row).text());

          if (temperature !== null && condition) {
            return {
              location: location,
              latitude: 0,
              longitude: 0,
              temperature,
              condition,
              rainfall: 0
            };
          }
        }
      }

      return null;
    } catch (error) {
      console.error('BMKG web scraping failed:', error);
      return null;
    }
  }

  private extractNumber(text: string): number | null {
    if (!text) return null;
    const match = text.match(/(-?\d+(?:\.\d+)?)/);
    return match ? parseFloat(match[1]) : null;
  }

  private extractTemperatureFromText(text: string): number | null {
    const tempMatch = text.match(/(\d+)°?[CF]?/i);
    return tempMatch ? parseInt(tempMatch[1]) : null;
  }

  private extractConditionFromBMKG(text: string): string {
    const conditions = [
      'cerah', 'berawan', 'mendung', 'hujan ringan', 'hujan sedang', 
      'hujan lebat', 'petir', 'kabut', 'asap', 'berawan tebal'
    ];

    const lowerText = text.toLowerCase();
    for (const condition of conditions) {
      if (lowerText.includes(condition)) {
        return condition.charAt(0).toUpperCase() + condition.slice(1);
      }
    }

    return 'Tidak diketahui';
  }
}

export const scrapingService = new ScrapingService();
