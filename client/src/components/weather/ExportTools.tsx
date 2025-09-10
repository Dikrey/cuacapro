import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Image, Loader2, Download, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WeatherData, DailyForecast } from '@/types/weather';
import { exportWeatherWidget, printWeatherReport } from '@/utils/exportUtils';
import { useToast } from '@/hooks/use-toast';

interface ExportToolsProps {
  weatherData: WeatherData;
  forecastData: DailyForecast[];
}

export function ExportTools({ weatherData, forecastData }: ExportToolsProps) {
  const [isExporting, setIsExporting] = useState<string | null>(null);
  const { toast } = useToast();

  const handleExport = async (format: 'pdf' | 'png') => {
    try {
      setIsExporting(format);
      
      // Create a temporary element with weather data for export
      const exportElement = document.createElement('div');
      exportElement.id = 'weather-export';
      exportElement.style.position = 'absolute';
      exportElement.style.left = '-9999px';
      exportElement.style.width = '800px';
      exportElement.style.padding = '20px';
      exportElement.style.background = 'white';
      exportElement.style.fontFamily = 'Inter, sans-serif';
      
      exportElement.innerHTML = `
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #1f2937; margin: 0 0 10px 0; font-size: 2rem;">WeatherIndo Report</h1>
          <p style="color: #6b7280; margin: 0;">${new Date().toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}</p>
        </div>

        <div style="margin-bottom: 30px; padding: 20px; border: 1px solid #e5e7eb; border-radius: 12px;">
          <h2 style="color: #374151; margin: 0 0 20px 0; font-size: 1.5rem;">Current Weather</h2>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
            <div>
              <h3 style="color: #1f2937; margin: 0 0 10px 0; font-size: 1.25rem;">${weatherData.location}</h3>
              <p style="font-size: 3rem; font-weight: bold; color: #3b82f6; margin: 0;">${weatherData.temperature}°C</p>
              <p style="color: #6b7280; margin: 5px 0; font-size: 1.1rem;">${weatherData.condition}</p>
              <p style="color: #6b7280; margin: 0;">Feels like ${weatherData.feelsLike || weatherData.temperature}°C</p>
            </div>
            <div>
              <div style="display: grid; gap: 8px;">
                <div style="display: flex; justify-content: space-between;">
                  <span>Humidity:</span> <strong>${weatherData.humidity || 'N/A'}%</strong>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span>Wind Speed:</span> <strong>${weatherData.windSpeed || 'N/A'} km/h</strong>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span>Pressure:</span> <strong>${weatherData.pressure || 'N/A'} hPa</strong>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span>Visibility:</span> <strong>${weatherData.visibility || 'N/A'} km</strong>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span>Rainfall:</span> <strong>${weatherData.rainfall || 0} mm</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        ${forecastData && forecastData.length > 0 ? `
          <div style="margin-bottom: 30px;">
            <h2 style="color: #374151; margin: 0 0 20px 0; font-size: 1.5rem;">7-Day Forecast</h2>
            ${forecastData.slice(0, 7).map((day, index) => `
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #f3f4f6;">
                <div style="flex: 1;">
                  <strong>${index === 0 ? 'Today' : index === 1 ? 'Tomorrow' : new Date(day.date).toLocaleDateString('en-US', { weekday: 'long' })}</strong>
                  <p style="color: #6b7280; margin: 0; font-size: 0.9rem;">${day.description}</p>
                </div>
                <div style="text-align: center; flex: 1;">
                  <span>${day.condition}</span>
                </div>
                <div style="text-align: right; flex: 1;">
                  <span style="font-weight: bold;">${day.temperatureHigh}°</span>
                  <span style="color: #6b7280;"> / ${day.temperatureLow}°</span>
                  <p style="margin: 0; font-size: 0.8rem; color: #3b82f6;">${day.chanceOfRain}% rain</p>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 0.9rem;">
          <p>Data provided by WeatherIndo • Weather data from BMKG, OpenWeatherMap, and other reliable sources</p>
          <p>Visit <strong>weatherindo.com</strong> for real-time weather updates</p>
        </div>
      `;

      document.body.appendChild(exportElement);

      await exportWeatherWidget('weather-export', {
        filename: `weather-${weatherData.location.replace(/[^a-zA-Z0-9]/g, '-')}-${new Date().toISOString().split('T')[0]}`,
        format,
        quality: 0.95
      });

      document.body.removeChild(exportElement);

      toast({
        title: "Export successful",
        description: `Weather report exported as ${format.toUpperCase()}`,
      });
    } catch (error) {
      console.error('Export failed:', error);
      toast({
        variant: "destructive",
        title: "Export failed",
        description: error instanceof Error ? error.message : "Please try again later",
      });
    } finally {
      setIsExporting(null);
    }
  };

  const handlePrint = () => {
    try {
      printWeatherReport(weatherData, forecastData);
      toast({
        title: "Print dialog opened",
        description: "Weather report is ready to print",
      });
    } catch (error) {
      console.error('Print failed:', error);
      toast({
        variant: "destructive",
        title: "Print failed",
        description: error instanceof Error ? error.message : "Please try again later",
      });
    }
  };

  return (
    <motion.div 
      className="glassmorphism rounded-xl p-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      data-testid="export-tools-card"
    >
      <h4 className="font-semibold mb-3 text-foreground">Export Data</h4>
      <div className="space-y-2">
        <Button
          onClick={() => handleExport('pdf')}
          disabled={isExporting === 'pdf'}
          className="w-full p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          data-testid="button-export-pdf"
        >
          {isExporting === 'pdf' ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <FileText className="w-4 h-4 mr-2" />
              Export PDF
            </>
          )}
        </Button>
        
        <Button
          onClick={() => handleExport('png')}
          disabled={isExporting === 'png'}
          className="w-full p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          data-testid="button-export-png"
        >
          {isExporting === 'png' ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <Image className="w-4 h-4 mr-2" />
              Export PNG
            </>
          )}
        </Button>

        <Button
          onClick={handlePrint}
          className="w-full p-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm"
          data-testid="button-print"
        >
          <Printer className="w-4 h-4 mr-2" />
          Print Report
        </Button>
      </div>

      <div className="mt-3 pt-3 border-t border-border">
        <p className="text-xs text-muted-foreground text-center">
          Export laporan cuaca dalam format PDF atau gambar untuk dibagikan atau disimpan
        </p>
      </div>
    </motion.div>
  );
}
