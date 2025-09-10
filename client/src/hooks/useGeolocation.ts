import { useState, useEffect, useCallback } from 'react';
import { GeolocationData } from '@/types/weather';

interface UseGeolocationOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
  autoStart?: boolean;
}

interface UseGeolocationReturn {
  location: GeolocationData | null;
  error: string | null;
  isLoading: boolean;
  isSupported: boolean;
  getCurrentLocation: () => Promise<GeolocationData>;
  clearLocation: () => void;
}

export function useGeolocation(options: UseGeolocationOptions = {}): UseGeolocationReturn {
  const {
    enableHighAccuracy = true,
    timeout = 10000,
    maximumAge = 300000, // 5 minutes
    autoStart = false,
  } = options;

  const [location, setLocation] = useState<GeolocationData | null>(() => {
    // Try to get cached location from localStorage
    try {
      const cached = localStorage.getItem('weather-location');
      if (cached) {
        const parsedLocation = JSON.parse(cached);
        // Check if cached location is not too old (1 hour)
        if (Date.now() - parsedLocation.timestamp < 60 * 60 * 1000) {
          return parsedLocation;
        }
      }
    } catch (error) {
      console.error('Error reading cached location:', error);
    }
    return null;
  });

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const isSupported = 'geolocation' in navigator;

  const getCurrentLocation = useCallback((): Promise<GeolocationData> => {
    return new Promise((resolve, reject) => {
      if (!isSupported) {
        const errorMsg = 'Geolocation is not supported by this browser';
        setError(errorMsg);
        reject(new Error(errorMsg));
        return;
      }

      setIsLoading(true);
      setError(null);

      const options: PositionOptions = {
        enableHighAccuracy,
        timeout,
        maximumAge,
      };

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const locationData: GeolocationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: Date.now(),
          };

          setLocation(locationData);
          setIsLoading(false);
          setError(null);

          // Cache location in localStorage
          try {
            localStorage.setItem('weather-location', JSON.stringify(locationData));
          } catch (error) {
            console.error('Error caching location:', error);
          }

          resolve(locationData);
        },
        (error) => {
          setIsLoading(false);
          
          let errorMessage: string;
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Location access denied by user. Please enable location services and try again.';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location information is unavailable. Please check your GPS settings.';
              break;
            case error.TIMEOUT:
              errorMessage = 'Location request timed out. Please try again.';
              break;
            default:
              errorMessage = 'An unknown error occurred while retrieving location.';
              break;
          }

          setError(errorMessage);
          reject(new Error(errorMessage));
        },
        options
      );
    });
  }, [enableHighAccuracy, timeout, maximumAge, isSupported]);

  const clearLocation = useCallback(() => {
    setLocation(null);
    setError(null);
    try {
      localStorage.removeItem('weather-location');
    } catch (error) {
      console.error('Error clearing cached location:', error);
    }
  }, []);

  // Auto-start geolocation if enabled
  useEffect(() => {
    if (autoStart && !location && !error) {
      getCurrentLocation().catch(() => {
        // Error handling is already done in getCurrentLocation
      });
    }
  }, [autoStart, location, error, getCurrentLocation]);

  return {
    location,
    error,
    isLoading,
    isSupported,
    getCurrentLocation,
    clearLocation,
  };
}

// Hook for watching position changes
export function useWatchGeolocation(options: UseGeolocationOptions = {}) {
  const {
    enableHighAccuracy = true,
    timeout = 10000,
    maximumAge = 300000, // 5 minutes
  } = options;

  const [location, setLocation] = useState<GeolocationData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [watchId, setWatchId] = useState<number | null>(null);

  const isSupported = 'geolocation' in navigator;

  const startWatching = useCallback(() => {
    if (!isSupported) {
      setError('Geolocation is not supported by this browser');
      return;
    }

    if (watchId !== null) {
      // Already watching
      return;
    }

    const options: PositionOptions = {
      enableHighAccuracy,
      timeout,
      maximumAge,
    };

    const id = navigator.geolocation.watchPosition(
      (position) => {
        const locationData: GeolocationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: Date.now(),
        };

        setLocation(locationData);
        setError(null);
      },
      (error) => {
        let errorMessage: string;
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied by user';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out';
            break;
          default:
            errorMessage = 'An unknown error occurred while retrieving location';
            break;
        }
        setError(errorMessage);
      },
      options
    );

    setWatchId(id);
  }, [enableHighAccuracy, timeout, maximumAge, isSupported, watchId]);

  const stopWatching = useCallback(() => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
  }, [watchId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [watchId]);

  return {
    location,
    error,
    isSupported,
    isWatching: watchId !== null,
    startWatching,
    stopWatching,
  };
}
