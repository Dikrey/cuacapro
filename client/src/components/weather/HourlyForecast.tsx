import React from 'react';
import { motion } from 'framer-motion';
import { getWeatherIcon } from '@/utils/weatherIcons';
import { HourlyForecast as HourlyForecastType } from '@/types/weather';

interface HourlyForecastProps {
  location: string;
  currentCondition: string;
}

export function HourlyForecast({ location, currentCondition }: HourlyForecastProps) {
  // Generate mock hourly data based on current conditions
  // In a real app, this would come from an API
  const generateHourlyData = (): HourlyForecastType[] => {
    const hours: HourlyForecastType[] = [];
    const baseTemp = 28;
    const currentHour = new Date().getHours();
    
    for (let i = 0; i < 12; i++) {
      const hour = (currentHour + i) % 24;
      const time = new Date();
      time.setHours(hour, 0, 0, 0);
      
      // Simulate temperature variation throughout the day
      let temp = baseTemp;
      if (hour >= 6 && hour <= 18) {
        temp = baseTemp + Math.sin((hour - 6) * Math.PI / 12) * 5;
      } else {
        temp = baseTemp - 3;
      }
      
      // Simulate weather condition changes
      let condition = currentCondition;
      let rainChance = 0;
      
      if (i > 3 && i < 8) {
        condition = 'Berawan';
        rainChance = 20 + Math.random() * 30;
      } else if (i >= 8) {
        condition = 'Hujan Ringan';
        rainChance = 60 + Math.random() * 35;
      }
      
      hours.push({
        time,
        temperature: Math.round(temp),
        condition,
        chanceOfRain: Math.round(rainChance)
      });
    }
    
    return hours;
  };

  const hourlyData = generateHourlyData();

  return (
    <motion.div 
      className="glassmorphism rounded-xl p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      data-testid="hourly-forecast-card"
    >
      <h3 className="text-lg font-semibold mb-4 text-foreground">Prakiraan Per Jam</h3>
      <div className="flex space-x-4 overflow-x-auto pb-2">
        {hourlyData.map((hour, index) => {
          const WeatherIcon = getWeatherIcon(hour.condition, hour.time.getHours() < 6 || hour.time.getHours() > 18);
          const isCurrentHour = index === 0;
          
          return (
            <motion.div
              key={index}
              className={`flex-shrink-0 text-center p-3 rounded-lg min-w-[80px] transition-all ${
                isCurrentHour 
                  ? 'bg-primary/20 border border-primary/30' 
                  : 'bg-secondary/30 hover:bg-secondary/50'
              }`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.05 }}
              data-testid={`hourly-item-${index}`}
            >
              <p className="text-xs text-muted-foreground mb-2" data-testid={`text-hour-${index}`}>
                {index === 0 ? 'Sekarang' : hour.time.toLocaleTimeString('id-ID', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </p>
              <motion.div
                className="flex justify-center mb-2"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
              >
                <WeatherIcon className="w-6 h-6 weather-icon-sunny" />
              </motion.div>
              <p className="font-medium text-sm mb-1" data-testid={`text-temp-${index}`}>
                {hour.temperature}°
              </p>
              <p className="text-xs text-muted-foreground" data-testid={`text-rain-${index}`}>
                {hour.chanceOfRain}%
              </p>
              
              {/* Rain probability indicator */}
              {hour.chanceOfRain > 0 && (
                <div className="mt-2">
                  <div className="w-full bg-secondary/30 rounded-full h-1">
                    <motion.div 
                      className="bg-blue-500 h-1 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${hour.chanceOfRain}%` }}
                      transition={{ delay: index * 0.05 + 0.3, duration: 0.5 }}
                    />
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
