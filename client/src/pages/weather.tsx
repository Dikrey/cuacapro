import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WeatherCard } from '@/components/weather/WeatherCard';
import { WeatherDetails } from '@/components/weather/WeatherDetails';
import { HourlyForecast } from '@/components/weather/HourlyForecast';
import { WeeklyForecast } from '@/components/weather/WeeklyForecast';
import { WeatherAlert } from '@/components/weather/WeatherAlert';
import { SearchBar } from '@/components/weather/SearchBar';
import { ExportTools } from '@/components/weather/ExportTools';
import { ShareButtons } from '@/components/weather/ShareButtons';
import { WeatherWidget } from '@/components/weather/WeatherWidget';
import { ThemeToggle } from '@/components/weather/ThemeToggle';
import { BackgroundAnimations } from '@/components/weather/BackgroundAnimations';
import { Button } from '@/components/ui/button';
import { useCurrentWeather, useWeatherByCoordinates, useWeatherForecast, useWeatherAlerts } from '@/hooks/useWeather';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useToast } from '@/hooks/use-toast';
import { CloudSun, Share2, Github, Twitter, Instagram } from 'lucide-react';

export default function WeatherPage() {
  const [selectedLocation, setSelectedLocation] = useState<string>('Jakarta');
  const [isUsingGeolocation, setIsUsingGeolocation] = useState(false);
  const [showWidgetPreview, setShowWidgetPreview] = useState(false);
  const { toast } = useToast();

  const { 
    location: userLocation, 
    getCurrentLocation, 
    isLoading: locationLoading,
    error: locationError 
  } = useGeolocation();

  // Weather data queries
  const { 
    data: weatherData, 
    isLoading: weatherLoading, 
    error: weatherError 
  } = useCurrentWeather(selectedLocation, !isUsingGeolocation);

  const { 
    data: locationWeatherData, 
    isLoading: locationWeatherLoading,
    error: locationWeatherError 
  } = useWeatherByCoordinates(
    userLocation?.latitude, 
    userLocation?.longitude, 
    isUsingGeolocation && !!userLocation
  );

  const { 
    data: forecastData, 
    isLoading: forecastLoading 
  } = useWeatherForecast(selectedLocation, 7);

  const { 
    data: alertsData 
  } = useWeatherAlerts(selectedLocation);

  // Use location-based weather data if available, otherwise use search-based data
  const currentWeatherData = isUsingGeolocation ? locationWeatherData : weatherData;
  const isLoadingWeather = isUsingGeolocation ? locationWeatherLoading : weatherLoading;
  const currentWeatherError = isUsingGeolocation ? locationWeatherError : weatherError;

  // Determine if it's night time
  const isNight = () => {
    const hour = new Date().getHours();
    return hour < 6 || hour > 18;
  };

  const handleLocationSelect = (location: string) => {
    setSelectedLocation(location);
    setIsUsingGeolocation(false);
  };

  const handleUseCurrentLocation = async () => {
    try {
      setIsUsingGeolocation(true);
      await getCurrentLocation();
      toast({
        title: "Location detected",
        description: "Using your current location for weather data",
      });
    } catch (error) {
      setIsUsingGeolocation(false);
      toast({
        variant: "destructive",
        title: "Location access denied",
        description: "Please enable location services or search for a city manually",
      });
    }
  };

  const handleDismissAlert = (alertId: string) => {
    // In a real app, this would call an API to dismiss the alert
    toast({
      title: "Alert dismissed",
      description: "Weather alert has been dismissed",
    });
  };

  useEffect(() => {
    // Update document title with current weather
    if (currentWeatherData) {
      document.title = `${currentWeatherData.temperature}°C in ${currentWeatherData.location} - WeatherIndo`;
    }
  }, [currentWeatherData]);

  return (
    <BackgroundAnimations 
      weatherCondition={currentWeatherData?.condition || 'clear'} 
      isNight={isNight()}
    >
      <div className="relative z-10 min-h-screen">
        {/* Navigation Header */}
        <motion.nav 
          className="glassmorphism sticky top-0 z-50 p-4"
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <motion.div 
              className="flex items-center space-x-3"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <CloudSun className="text-primary text-2xl" data-testid="logo-icon" />
              <h1 className="text-xl font-bold text-foreground">WeatherIndo</h1>
            </motion.div>
            
            <div className="flex items-center space-x-4">
              <ThemeToggle />
              <Button 
                variant="ghost" 
                size="icon"
                className="p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                data-testid="button-share"
              >
                <Share2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </motion.nav>

        {/* Weather Alerts */}
        <AnimatePresence>
          {alertsData && alertsData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              className="mx-4 mt-4"
            >
              {alertsData.map((alert, index) => (
                <WeatherAlert 
                  key={alert.id || index}
                  alert={alert}
                  onDismiss={() => handleDismissAlert(alert.id || String(index))}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
          {/* Search Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <SearchBar
              onLocationSelect={handleLocationSelect}
              onUseCurrentLocation={handleUseCurrentLocation}
              isLoadingLocation={locationLoading}
              selectedLocation={selectedLocation}
            />
          </motion.div>

          {/* Weather Error State */}
          {currentWeatherError && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glassmorphism rounded-xl p-6 text-center"
            >
              <p className="text-destructive font-medium">Failed to load weather data</p>
              <p className="text-muted-foreground text-sm mt-2">
                {currentWeatherError.message || 'Please check your connection and try again'}
              </p>
            </motion.div>
          )}

          {/* Main Weather Display */}
          {currentWeatherData && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <motion.div
                  className="lg:col-span-2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <WeatherCard 
                    weatherData={currentWeatherData}
                    isLoading={isLoadingWeather}
                    isNight={isNight()}
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <WeatherDetails 
                    weatherData={currentWeatherData}
                    isLoading={isLoadingWeather}
                  />
                </motion.div>
              </div>

              {/* Hourly Forecast */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <HourlyForecast 
                  location={currentWeatherData.location}
                  currentCondition={currentWeatherData.condition}
                />
              </motion.div>

              {/* Weekly Forecast */}
              {forecastData && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <WeeklyForecast 
                    forecast={forecastData}
                    isLoading={forecastLoading}
                  />
                </motion.div>
              )}

              {/* Tools and Features */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                >
                  <ExportTools 
                    weatherData={currentWeatherData}
                    forecastData={forecastData || []}
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                >
                  <ShareButtons 
                    weatherData={currentWeatherData}
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 }}
                  className="glassmorphism rounded-xl p-4"
                >
                  <h4 className="font-semibold mb-3 text-foreground">Sumber Data</h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">BMKG</span>
                      <span className="w-2 h-2 bg-green-500 rounded-full" data-testid="status-bmkg"></span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">OpenWeather</span>
                      <span className="w-2 h-2 bg-green-500 rounded-full" data-testid="status-openweather"></span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">WeatherAPI</span>
                      <span className="w-2 h-2 bg-yellow-500 rounded-full" data-testid="status-weatherapi"></span>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.0 }}
                  className="glassmorphism rounded-xl p-4"
                >
                  <h4 className="font-semibold mb-3 text-foreground">Widget</h4>
                  <Button 
                    className="w-full p-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm"
                    onClick={() => setShowWidgetPreview(!showWidgetPreview)}
                    data-testid="button-widget-code"
                  >
                    <span className="mr-2">📄</span>
                    Dapatkan Kode
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">Embed widget di website Anda</p>
                </motion.div>
              </div>

              {/* Widget Preview */}
              <AnimatePresence>
                {showWidgetPreview && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <WeatherWidget 
                      weatherData={currentWeatherData}
                      onClose={() => setShowWidgetPreview(false)}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}

          {/* Loading State */}
          {isLoadingWeather && !currentWeatherData && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 glassmorphism rounded-xl p-6">
                  <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-muted rounded w-1/2"></div>
                    <div className="h-16 bg-muted rounded w-1/3"></div>
                    <div className="h-4 bg-muted rounded w-2/3"></div>
                  </div>
                </div>
                <div className="glassmorphism rounded-xl p-6">
                  <div className="animate-pulse space-y-4">
                    <div className="h-6 bg-muted rounded w-1/2"></div>
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="flex justify-between">
                        <div className="h-4 bg-muted rounded w-1/3"></div>
                        <div className="h-4 bg-muted rounded w-1/4"></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <motion.footer 
          className="glassmorphism mt-12 p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          <div className="max-w-7xl mx-auto text-center">
            <div className="flex items-center justify-center space-x-6 mb-4">
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-github">
                <Github className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-twitter">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-instagram">
                <Instagram className="w-5 h-5" />
              </a>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 WeatherIndo. Data cuaca dari BMKG, OpenWeatherMap, dan sumber terpercaya lainnya.
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Dibuat dengan ❤️ untuk Indonesia | 
              <a href="#" className="text-primary hover:underline ml-1" data-testid="link-api-docs">API Documentation</a> | 
              <a href="#" className="text-primary hover:underline ml-1" data-testid="link-privacy">Privacy Policy</a>
            </p>
          </div>
        </motion.footer>
      </div>
    </BackgroundAnimations>
  );
}
