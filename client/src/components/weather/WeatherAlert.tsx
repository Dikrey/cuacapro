import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, X, Clock, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WeatherAlert as WeatherAlertType } from '@/types/weather';

interface WeatherAlertProps {
  alert: WeatherAlertType;
  onDismiss: () => void;
}

export function WeatherAlert({ alert, onDismiss }: WeatherAlertProps) {
  const getSeverityColor = (severity: WeatherAlertType['severity']) => {
    switch (severity) {
      case 'extreme':
        return 'border-red-500 bg-red-500/10 text-red-700 dark:text-red-400';
      case 'high':
        return 'border-orange-500 bg-orange-500/10 text-orange-700 dark:text-orange-400';
      case 'medium':
        return 'border-yellow-500 bg-yellow-500/10 text-yellow-700 dark:text-yellow-400';
      case 'low':
        return 'border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-400';
      default:
        return 'border-gray-500 bg-gray-500/10 text-gray-700 dark:text-gray-400';
    }
  };

  const getSeverityIcon = (severity: WeatherAlertType['severity']) => {
    switch (severity) {
      case 'extreme':
        return '🚨';
      case 'high':
        return '⚠️';
      case 'medium':
        return '⚡';
      case 'low':
        return 'ℹ️';
      default:
        return '📢';
    }
  };

  const formatTime = (date?: Date) => {
    if (!date) return null;
    return new Date(date).toLocaleString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: 'short'
    });
  };

  return (
    <motion.div
      className={`glassmorphism rounded-lg border ${getSeverityColor(alert.severity)} ${
        alert.severity === 'extreme' ? 'notification-extreme' : ''
      }`}
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      data-testid={`weather-alert-${alert.severity}`}
    >
      <div className="p-4">
        <div className="flex items-start space-x-3">
          <motion.div
            className="flex-shrink-0 mt-0.5"
            animate={alert.severity === 'extreme' ? { 
              rotate: [0, -10, 10, -10, 0],
              scale: [1, 1.1, 1, 1.1, 1]
            } : {}}
            transition={{ 
              duration: 0.5, 
              repeat: alert.severity === 'extreme' ? Infinity : 0,
              repeatDelay: 2
            }}
          >
            <div className="flex items-center space-x-1">
              <span className="text-xl">{getSeverityIcon(alert.severity)}</span>
              <AlertTriangle className="w-5 h-5" />
            </div>
          </motion.div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold mb-1" data-testid="text-alert-title">
                  {alert.title}
                </h3>
                <p className="text-sm opacity-90 mb-2" data-testid="text-alert-description">
                  {alert.description}
                </p>
                
                <div className="flex flex-wrap items-center gap-3 text-xs opacity-75">
                  {alert.location && (
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-3 h-3" />
                      <span data-testid="text-alert-location">{alert.location}</span>
                    </div>
                  )}
                  
                  {(alert.startTime || alert.endTime) && (
                    <div className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span data-testid="text-alert-time">
                        {alert.startTime && formatTime(alert.startTime)}
                        {alert.startTime && alert.endTime && ' - '}
                        {alert.endTime && formatTime(alert.endTime)}
                      </span>
                    </div>
                  )}
                  
                  <span className="px-2 py-1 bg-current/20 rounded-full text-xs font-medium capitalize" data-testid="text-alert-severity">
                    {alert.severity}
                  </span>
                </div>
              </div>
              
              <Button 
                variant="ghost" 
                size="icon"
                onClick={onDismiss}
                className="ml-2 text-current hover:bg-current/20 h-6 w-6"
                data-testid="button-dismiss-alert"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Progress bar for time-based alerts */}
      {alert.startTime && alert.endTime && (
        <div className="px-4 pb-3">
          <div className="w-full bg-current/20 rounded-full h-1">
            <motion.div 
              className="bg-current h-1 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: '60%' }} // This would be calculated based on actual time
              transition={{ duration: 1, delay: 0.5 }}
            />
          </div>
          <p className="text-xs opacity-75 mt-1">Alert aktif hingga {formatTime(alert.endTime)}</p>
        </div>
      )}
    </motion.div>
  );
}
