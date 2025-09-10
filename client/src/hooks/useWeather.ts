import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { WeatherData, DailyForecast, WeatherAlert, FavoriteLocation } from '@/types/weather';
import { apiRequest } from '@/lib/queryClient';

export function useCurrentWeather(location: string, enabled: boolean = true) {
  return useQuery<WeatherData>({
    queryKey: ['/api/weather/current', location],
    enabled: enabled && !!location,
    staleTime: 15 * 60 * 1000, // 15 minutes
    retry: 2,
  });
}

export function useWeatherByCoordinates(latitude?: number, longitude?: number, enabled: boolean = true) {
  return useQuery<WeatherData>({
    queryKey: ['/api/weather/coordinates', { lat: latitude, lon: longitude }],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/weather/coordinates?lat=${latitude}&lon=${longitude}`);
      return response.json();
    },
    enabled: enabled && latitude !== undefined && longitude !== undefined,
    staleTime: 15 * 60 * 1000, // 15 minutes
    retry: 2,
  });
}

export function useWeatherForecast(location: string, days: number = 7, enabled: boolean = true) {
  return useQuery<DailyForecast[]>({
    queryKey: ['/api/weather/forecast', location, days],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/weather/forecast/${encodeURIComponent(location)}?days=${days}`);
      return response.json();
    },
    enabled: enabled && !!location,
    staleTime: 30 * 60 * 1000, // 30 minutes
    retry: 1,
  });
}

export function useWeatherAlerts(location?: string) {
  return useQuery<WeatherAlert[]>({
    queryKey: location ? ['/api/weather/alerts', location] : ['/api/weather/alerts'],
    queryFn: async () => {
      const url = location 
        ? `/api/weather/alerts/${encodeURIComponent(location)}`
        : '/api/weather/alerts';
      const response = await apiRequest('GET', url);
      return response.json();
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 1,
  });
}

export function useFavoriteLocations() {
  return useQuery<FavoriteLocation[]>({
    queryKey: ['/api/weather/favorites'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useAddFavoriteLocation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (locationData: { location: string; latitude: number; longitude: number }) => {
      const response = await apiRequest('POST', '/api/weather/favorites', locationData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/weather/favorites'] });
    },
  });
}

export function useRemoveFavoriteLocation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (location: string) => {
      const response = await apiRequest('DELETE', `/api/weather/favorites/${encodeURIComponent(location)}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/weather/favorites'] });
    },
  });
}

export function useLocationSearch(query: string, enabled: boolean = true) {
  return useQuery({
    queryKey: ['/api/weather/search', query],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/weather/search?q=${encodeURIComponent(query)}`);
      return response.json();
    },
    enabled: enabled && query.length >= 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
