import React from 'react';
import { motion } from 'framer-motion';
import { Droplets, Wind, Gauge, CloudRain } from 'lucide-react';
import { WeatherData } from '@/types/weather';

interface WeatherDetailsProps {
  weatherData: WeatherData;
  isLoading?: boolean;
}

export function WeatherDetails({ weatherData, isLoading }: WeatherDetailsProps) {
  if (isLoading) {
    return (
      <div className="glassmorphism rounded-xl p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-muted rounded w-1/2 mb-4"></div>
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-muted rounded"></div>
                  <div className="h-4 bg-muted rounded w-20"></div>
                </div>
                <div className="h-4 bg-muted rounded w-12"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const details = [
    {
      icon: Droplets,
      label: 'Kelembaban',
      value: weatherData.humidity ? `${weatherData.humidity}%` : 'N/A',
      color: 'text-blue-500',
      testId: 'text-humidity'
    },
    {
      icon: Wind,
      label: 'Kec. Angin',
      value: weatherData.windSpeed ? `${Math.round(weatherData.windSpeed)} km/h` : 'N/A',
      color: 'text-green-500',
      testId: 'text-wind-speed'
    },
    {
      icon: Gauge,
      label: 'Tekanan',
      value: weatherData.pressure ? `${weatherData.pressure} hPa` : 'N/A',
      color: 'text-purple-500',
      testId: 'text-pressure'
    },
    {
      icon: CloudRain,
      label: 'Curah Hujan',
      value: `${weatherData.rainfall || 0} mm`,
      color: 'text-cyan-500',
      testId: 'text-rainfall'
    }
  ];

  return (
    <motion.div 
      className="glassmorphism rounded-xl p-6"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      data-testid="weather-details-card"
    >
      <h3 className="text-lg font-semibold mb-4 text-foreground">Detail Cuaca</h3>
      <div className="space-y-4">
        {details.map((detail, index) => (
          <motion.div
            key={detail.label}
            className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary/30 transition-colors"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center space-x-2">
              <detail.icon className={`w-4 h-4 ${detail.color}`} />
              <span className="text-sm text-muted-foreground">{detail.label}</span>
            </div>
            <span className="font-medium" data-testid={detail.testId}>
              {detail.value}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Additional Details */}
      {(weatherData.windDirection || weatherData.cloudCover) && (
        <div className="mt-4 pt-4 border-t border-border space-y-3">
          {weatherData.windDirection && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Arah Angin</span>
              <span className="font-medium" data-testid="text-wind-direction">
                {weatherData.windDirection}°
              </span>
            </div>
          )}
          {weatherData.cloudCover && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Tutupan Awan</span>
              <span className="font-medium" data-testid="text-cloud-cover">
                {weatherData.cloudCover}%
              </span>
            </div>
          )}
        </div>
      )}

      {/* Weather Quality Indicator */}
      <div className="mt-4 pt-4 border-t border-border">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Kualitas Udara</span>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="font-medium text-green-600" data-testid="text-air-quality">Baik</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
