import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Code, Download, Check, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { WeatherData } from '@/types/weather';
import { generateWidgetEmbedCode, copyWidgetCodeToClipboard } from '@/utils/exportUtils';
import { getWeatherIcon } from '@/utils/weatherIcons';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from './ThemeToggle';

interface WeatherWidgetProps {
  weatherData: WeatherData;
  onClose: () => void;
}

export function WeatherWidget({ weatherData, onClose }: WeatherWidgetProps) {
  const [widgetOptions, setWidgetOptions] = useState({
    width: 300,
    height: 400,
    theme: 'light' as 'light' | 'dark',
    showForecast: false,
    showDetails: true,
  });
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const { theme } = useTheme();

  const WeatherIcon = getWeatherIcon(weatherData.condition);

  const handleCopyCode = async () => {
    try {
      const code = generateWidgetEmbedCode(weatherData.location, widgetOptions);
      await copyWidgetCodeToClipboard(code);
      setCopied(true);
      toast({
        title: "Code copied",
        description: "Widget embed code copied to clipboard",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Copy failed",
        description: "Please try again or manually copy the code",
      });
    }
  };

  const handleDownloadHTML = () => {
    try {
      const code = generateWidgetEmbedCode(weatherData.location, widgetOptions);
      const blob = new Blob([code], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `weather-widget-${weatherData.location.replace(/[^a-zA-Z0-9]/g, '-')}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Download started",
        description: "Widget HTML file is being downloaded",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Download failed",
        description: "Please try again later",
      });
    }
  };

  return (
    <motion.div
      className="glassmorphism rounded-xl p-6"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.3 }}
      data-testid="weather-widget-preview"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">Weather Widget</h3>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground"
          data-testid="button-close-widget"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      <Tabs defaultValue="preview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="customize">Customize</TabsTrigger>
          <TabsTrigger value="code">Get Code</TabsTrigger>
        </TabsList>

        <TabsContent value="preview" className="space-y-4">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">Preview of your weather widget:</p>
            
            {/* Widget Preview */}
            <div className="max-w-sm mx-auto border-2 border-dashed border-border rounded-lg p-4">
              <motion.div
                className={`rounded-lg p-4 text-center ${
                  widgetOptions.theme === 'dark' 
                    ? 'bg-gray-800 text-white' 
                    : 'bg-white text-gray-900'
                } shadow-lg`}
                style={{ 
                  width: Math.min(widgetOptions.width, 300),
                  maxWidth: '100%'
                }}
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
                data-testid="widget-preview"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium truncate">{weatherData.location}</span>
                  <WeatherIcon className="w-5 h-5 weather-icon-sunny" />
                </div>
                <div className="text-2xl font-bold mb-1">{weatherData.temperature}°C</div>
                <div className="text-xs opacity-75 mb-2">{weatherData.condition}</div>
                
                {widgetOptions.showDetails && (
                  <div className="text-xs opacity-60 space-y-1">
                    <div>Feels like {weatherData.feelsLike || weatherData.temperature}°C</div>
                    <div>Humidity: {weatherData.humidity || 'N/A'}%</div>
                  </div>
                )}
                
                <div className="text-xs opacity-50 mt-2 pt-2 border-t border-current/20">
                  Powered by WeatherIndo
                </div>
              </motion.div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="customize" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="widget-width">Width (px)</Label>
                <Input
                  id="widget-width"
                  type="number"
                  min="250"
                  max="600"
                  value={widgetOptions.width}
                  onChange={(e) => setWidgetOptions(prev => ({ 
                    ...prev, 
                    width: parseInt(e.target.value) || 300 
                  }))}
                  data-testid="input-widget-width"
                />
              </div>
              
              <div>
                <Label htmlFor="widget-height">Height (px)</Label>
                <Input
                  id="widget-height"
                  type="number"
                  min="200"
                  max="800"
                  value={widgetOptions.height}
                  onChange={(e) => setWidgetOptions(prev => ({ 
                    ...prev, 
                    height: parseInt(e.target.value) || 400 
                  }))}
                  data-testid="input-widget-height"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="widget-theme"
                  checked={widgetOptions.theme === 'dark'}
                  onCheckedChange={(checked) => setWidgetOptions(prev => ({ 
                    ...prev, 
                    theme: checked ? 'dark' : 'light' 
                  }))}
                  data-testid="switch-widget-theme"
                />
                <Label htmlFor="widget-theme">Dark theme</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="widget-details"
                  checked={widgetOptions.showDetails}
                  onCheckedChange={(checked) => setWidgetOptions(prev => ({ 
                    ...prev, 
                    showDetails: checked 
                  }))}
                  data-testid="switch-widget-details"
                />
                <Label htmlFor="widget-details">Show weather details</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="widget-forecast"
                  checked={widgetOptions.showForecast}
                  onCheckedChange={(checked) => setWidgetOptions(prev => ({ 
                    ...prev, 
                    showForecast: checked 
                  }))}
                  data-testid="switch-widget-forecast"
                />
                <Label htmlFor="widget-forecast">Show forecast</Label>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Customize your widget appearance and functionality. Changes will be reflected in the preview.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="code" className="space-y-4">
          <div>
            <Label>Embed Code</Label>
            <div className="mt-2 relative">
              <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto max-h-48 overflow-y-auto">
                <code data-testid="widget-embed-code">
                  {generateWidgetEmbedCode(weatherData.location, widgetOptions)}
                </code>
              </pre>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              onClick={handleCopyCode}
              disabled={copied}
              className="flex-1"
              data-testid="button-copy-widget-code"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Code
                </>
              )}
            </Button>

            <Button
              onClick={handleDownloadHTML}
              variant="outline"
              className="flex-1"
              data-testid="button-download-widget"
            >
              <Download className="w-4 h-4 mr-2" />
              Download HTML
            </Button>
          </div>

          <div className="pt-4 border-t border-border">
            <h4 className="font-medium mb-2">How to use:</h4>
            <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
              <li>Copy the embed code above</li>
              <li>Paste it into your website's HTML</li>
              <li>The widget will automatically display current weather</li>
              <li>The widget updates automatically every 15 minutes</li>
            </ol>
          </div>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
