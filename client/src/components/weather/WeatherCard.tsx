import React from 'react';
import { motion } from 'framer-motion';
import { Heart, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WeatherData } from '@/types/weather';
import { getWeatherIcon } from '@/utils/weatherIcons';
import { useAddFavoriteLocation, useRemoveFavoriteLocation, useFavoriteLocations } from '@/hooks/useWeather';
import { useToast } from '@/hooks/use-toast';

interface WeatherCardProps {
  weatherData: WeatherData;
  isLoading?: boolean;
  isNight?: boolean;
}

export function WeatherCard({ weatherData, isLoading, isNight = false }: WeatherCardProps) {
  const { toast } = useToast();
  const { data: favorites } = useFavoriteLocations();
  const addFavorite = useAddFavoriteLocation();
  const removeFavorite = useRemoveFavoriteLocation();

  const WeatherIcon = getWeatherIcon(weatherData.condition, isNight);
  
  const isFavorite = favorites?.some(fav => 
    fav.location.toLowerCase() === weatherData.location.toLowerCase()
  );

  const currentDate = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const handleToggleFavorite = async () => {
    try {
      if (isFavorite) {
        await removeFavorite.mutateAsync(weatherData.location);
        toast({
          title: "Removed from favorites",
          description: `${weatherData.location} removed from your favorites`,
        });
      } else {
        await addFavorite.mutateAsync({
          location: weatherData.location,
          latitude: weatherData.latitude,
          longitude: weatherData.longitude,
        });
        toast({
          title: "Added to favorites",
          description: `${weatherData.location} added to your favorites`,
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update favorites. Please try again.",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="glassmorphism rounded-xl p-6">
        <div className="animate-pulse space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-6 bg-muted rounded w-48"></div>
              <div className="h-4 bg-muted rounded w-32"></div>
            </div>
            <div className="h-6 w-6 bg-muted rounded"></div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="w-16 h-16 bg-muted rounded-full"></div>
              <div className="space-y-2">
                <div className="h-12 bg-muted rounded w-24"></div>
                <div className="h-4 bg-muted rounded w-32"></div>
                <div className="h-3 bg-muted rounded w-28"></div>
              </div>
            </div>
            <div className="space-y-2 text-right">
              <div className="h-4 bg-muted rounded w-24"></div>
              <div className="h-4 bg-muted rounded w-20"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      className="glassmorphism rounded-xl p-6"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      data-testid="weather-card-main"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2" data-testid="text-location">
            <MapPin className="w-5 h-5 text-muted-foreground" />
            {weatherData.location}
          </h2>
          <p className="text-muted-foreground" data-testid="text-date">{currentDate}</p>
        </div>
        <Button 
          variant="ghost" 
          size="icon"
          onClick={handleToggleFavorite}
          disabled={addFavorite.isPending || removeFavorite.isPending}
          className="text-muted-foreground hover:text-foreground"
          data-testid="button-favorite"
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
        </Button>
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <motion.div 
            className="animate-float"
            whileHover={{ scale: 1.1 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <WeatherIcon className="w-16 h-16 weather-icon-sunny" data-testid="icon-weather-main" />
          </motion.div>
          <div>
            <div className="text-5xl font-bold text-foreground" data-testid="text-temperature">
              {Math.round(weatherData.temperature)}°C
            </div>
            <p className="text-lg text-muted-foreground" data-testid="text-condition">
              {weatherData.condition}
            </p>
            <p className="text-sm text-muted-foreground" data-testid="text-feels-like">
              Terasa seperti {weatherData.feelsLike ? Math.round(weatherData.feelsLike) : weatherData.temperature}°C
            </p>
          </div>
        </div>
        
        <div className="text-right space-y-2">
          {weatherData.visibility && (
            <div className="flex items-center space-x-2 justify-end">
              <span className="text-muted-foreground">👁️</span>
              <span className="text-sm" data-testid="text-visibility">
                Jarak pandang: {weatherData.visibility} km
              </span>
            </div>
          )}
          {weatherData.uvIndex && (
            <div className="flex items-center space-x-2 justify-end">
              <span className="text-muted-foreground">☀️</span>
              <span className="text-sm" data-testid="text-uv-index">
                UV Index: {weatherData.uvIndex}
              </span>
            </div>
          )}
        </div>
      </div>

      {weatherData.source && (
        <div className="mt-4 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground text-center">
            Data dari {weatherData.source} • 
            {weatherData.timestamp && (
              <span className="ml-1">
                Diperbarui {new Date(weatherData.timestamp).toLocaleTimeString('id-ID', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            )}
          </p>
        </div>
      )}
    </motion.div>
  );
}
