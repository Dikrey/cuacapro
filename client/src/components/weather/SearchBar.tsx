import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Loader2, Clock, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLocationSearch, useFavoriteLocations } from '@/hooks/useWeather';
import { LocationSuggestion } from '@/types/weather';
import { useDebounce } from '@/hooks/useDebounce';

interface SearchBarProps {
  onLocationSelect: (location: string) => void;
  onUseCurrentLocation: () => void;
  isLoadingLocation?: boolean;
  selectedLocation?: string;
}

export function SearchBar({ 
  onLocationSelect, 
  onUseCurrentLocation, 
  isLoadingLocation, 
  selectedLocation 
}: SearchBarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  
  const { data: searchResults, isLoading: isSearching } = useLocationSearch(
    debouncedSearchQuery, 
    debouncedSearchQuery.length >= 2
  );
  
  const { data: favorites } = useFavoriteLocations();

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('weather-recent-searches');
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (error) {
        console.error('Error loading recent searches:', error);
      }
    }
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const saveRecentSearch = (location: string) => {
    const updated = [location, ...recentSearches.filter(item => item !== location)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('weather-recent-searches', JSON.stringify(updated));
  };

  const handleLocationSelect = (location: string) => {
    onLocationSelect(location);
    setSearchQuery('');
    setIsOpen(false);
    saveRecentSearch(location);
  };

  const handleInputChange = (value: string) => {
    setSearchQuery(value);
    setIsOpen(true);
  };

  const handleInputFocus = () => {
    setIsOpen(true);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const getSuggestions = (): Array<LocationSuggestion & { type: 'search' | 'favorite' | 'recent' }> => {
    const suggestions: Array<LocationSuggestion & { type: 'search' | 'favorite' | 'recent' }> = [];

    // Add search results
    if (searchResults && searchQuery.length >= 2) {
      searchResults.forEach((result: LocationSuggestion) => {
        suggestions.push({ ...result, type: 'search' });
      });
    }

    // Add favorites if no search query
    if (!searchQuery && favorites) {
      favorites.forEach(fav => {
        suggestions.push({
          name: fav.location,
          country: '',
          latitude: fav.latitude,
          longitude: fav.longitude,
          type: 'favorite'
        });
      });
    }

    // Add recent searches if no search query or search results
    if (!searchQuery || (searchResults && searchResults.length === 0)) {
      recentSearches.forEach(recent => {
        if (!suggestions.some(s => s.name === recent)) {
          suggestions.push({
            name: recent,
            country: '',
            type: 'recent'
          });
        }
      });
    }

    return suggestions.slice(0, 8);
  };

  const suggestions = getSuggestions();

  return (
    <div className="glassmorphism rounded-xl p-6" data-testid="search-bar-container">
      <div ref={searchRef} className="relative">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                ref={inputRef}
                type="text"
                placeholder="Cari kota atau kabupaten..."
                value={searchQuery}
                onChange={(e) => handleInputChange(e.target.value)}
                onFocus={handleInputFocus}
                className="w-full pl-10 pr-10 py-3 bg-input border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                data-testid="input-search-location"
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={clearSearch}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6"
                  data-testid="button-clear-search"
                >
                  ✕
                </Button>
              )}
              {isSearching && (
                <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 animate-spin text-muted-foreground" />
              )}
            </div>

            {/* Dropdown Suggestions */}
            <AnimatePresence>
              {isOpen && suggestions.length > 0 && (
                <motion.div
                  className="absolute top-full left-0 right-0 mt-2 glassmorphism rounded-lg border border-border z-50 max-h-64 overflow-y-auto"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  data-testid="search-suggestions"
                >
                  {suggestions.map((suggestion, index) => (
                    <motion.button
                      key={`${suggestion.name}-${index}`}
                      className="w-full text-left px-4 py-3 hover:bg-secondary/50 transition-colors flex items-center space-x-3 border-b border-border last:border-b-0"
                      onClick={() => handleLocationSelect(suggestion.name)}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.05 }}
                      data-testid={`suggestion-${index}`}
                    >
                      <div className="flex-shrink-0">
                        {suggestion.type === 'favorite' && (
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        )}
                        {suggestion.type === 'recent' && (
                          <Clock className="w-4 h-4 text-muted-foreground" />
                        )}
                        {suggestion.type === 'search' && (
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">
                          {suggestion.name}
                        </p>
                        {suggestion.country && (
                          <p className="text-sm text-muted-foreground">
                            {suggestion.region ? `${suggestion.region}, ` : ''}{suggestion.country}
                          </p>
                        )}
                      </div>
                      {suggestion.type === 'favorite' && (
                        <span className="text-xs text-muted-foreground">Favorit</span>
                      )}
                      {suggestion.type === 'recent' && (
                        <span className="text-xs text-muted-foreground">Terbaru</span>
                      )}
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Button 
            onClick={onUseCurrentLocation}
            disabled={isLoadingLocation}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium whitespace-nowrap"
            data-testid="button-current-location"
          >
            {isLoadingLocation ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Mendeteksi...
              </>
            ) : (
              <>
                <MapPin className="w-4 h-4 mr-2" />
                Lokasi Saya
              </>
            )}
          </Button>
        </div>

        {/* Current Selection */}
        {selectedLocation && !searchQuery && (
          <motion.div
            className="mt-3 flex items-center space-x-2 text-sm text-muted-foreground"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <MapPin className="w-3 h-3" />
            <span data-testid="text-selected-location">Menampilkan cuaca untuk: {selectedLocation}</span>
          </motion.div>
        )}
      </div>
    </div>
  );
}
