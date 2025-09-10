import React from 'react';
import { motion } from 'framer-motion';
import { DailyForecast } from '@/types/weather';
import { getWeatherIcon } from '@/utils/weatherIcons';

interface WeeklyForecastProps {
  forecast: DailyForecast[];
  isLoading?: boolean;
}

export function WeeklyForecast({ forecast, isLoading }: WeeklyForecastProps) {
  if (isLoading) {
    return (
      <div className="glassmorphism rounded-xl p-6">
        <div className="h-6 bg-muted rounded w-1/3 mb-4"></div>
        <div className="space-y-3">
          {[...Array(7)].map((_, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg">
              <div className="flex items-center space-x-4 flex-1">
                <div className="h-4 bg-muted rounded w-16"></div>
                <div className="w-6 h-6 bg-muted rounded"></div>
                <div className="flex-1">
                  <div className="h-4 bg-muted rounded w-24 mb-1"></div>
                  <div className="h-3 bg-muted rounded w-32"></div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="h-3 bg-muted rounded w-8"></div>
                <div className="flex space-x-2">
                  <div className="h-4 bg-muted rounded w-8"></div>
                  <div className="h-4 bg-muted rounded w-8"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!forecast || forecast.length === 0) {
    return (
      <div className="glassmorphism rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4 text-foreground">Prakiraan 7 Hari</h3>
        <div className="text-center py-8">
          <p className="text-muted-foreground">Prakiraan cuaca tidak tersedia</p>
          <p className="text-sm text-muted-foreground mt-2">Coba lagi nanti atau gunakan lokasi lain</p>
        </div>
      </div>
    );
  }

  const getDayName = (date: Date, index: number): string => {
    if (index === 0) return 'Hari ini';
    if (index === 1) return 'Besok';
    
    return new Date(date).toLocaleDateString('id-ID', { weekday: 'long' });
  };

  return (
    <motion.div 
      className="glassmorphism rounded-xl p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      data-testid="weekly-forecast-card"
    >
      <h3 className="text-lg font-semibold mb-4 text-foreground">Prakiraan 7 Hari</h3>
      <div className="space-y-3">
        {forecast.slice(0, 7).map((day, index) => {
          const WeatherIcon = getWeatherIcon(day.condition);
          const dayName = getDayName(day.date, index);
          
          return (
            <motion.div
              key={index}
              className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary/30 transition-colors cursor-pointer"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.01 }}
              data-testid={`daily-forecast-${index}`}
            >
              <div className="flex items-center space-x-4 flex-1">
                <span className="text-sm font-medium min-w-[70px]" data-testid={`text-day-${index}`}>
                  {dayName}
                </span>
                <motion.div
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  <WeatherIcon className="w-5 h-5 weather-icon-sunny" />
                </motion.div>
                <div className="flex-1">
                  <p className="text-sm font-medium" data-testid={`text-condition-${index}`}>
                    {day.condition}
                  </p>
                  <p className="text-xs text-muted-foreground" data-testid={`text-description-${index}`}>
                    {day.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-xs text-muted-foreground" data-testid={`text-rain-chance-${index}`}>
                  {day.chanceOfRain}%
                </span>
                <div className="flex space-x-2">
                  <span className="font-medium" data-testid={`text-high-temp-${index}`}>
                    {day.temperatureHigh}°
                  </span>
                  <span className="text-muted-foreground" data-testid={`text-low-temp-${index}`}>
                    {day.temperatureLow}°
                  </span>
                </div>
              </div>
              
              {/* Rain probability bar */}
              {day.chanceOfRain > 0 && (
                <div className="ml-2 w-1 h-8 bg-secondary/30 rounded-full overflow-hidden">
                  <motion.div 
                    className="w-full bg-blue-500 rounded-full"
                    initial={{ height: 0 }}
                    animate={{ height: `${day.chanceOfRain}%` }}
                    transition={{ delay: index * 0.05 + 0.3, duration: 0.5 }}
                  />
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="mt-4 pt-4 border-t border-border">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="text-center">
            <p className="text-muted-foreground">Suhu Tertinggi</p>
            <p className="font-semibold text-destructive" data-testid="text-week-high">
              {Math.max(...forecast.map(d => d.temperatureHigh))}°C
            </p>
          </div>
          <div className="text-center">
            <p className="text-muted-foreground">Suhu Terendah</p>
            <p className="font-semibold text-blue-500" data-testid="text-week-low">
              {Math.min(...forecast.map(d => d.temperatureLow))}°C
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
