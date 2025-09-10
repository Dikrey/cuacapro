import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Send, Link, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WeatherData } from '@/types/weather';
import { shareToWhatsApp, shareToTelegram } from '@/utils/exportUtils';
import { useToast } from '@/hooks/use-toast';

interface ShareButtonsProps {
  weatherData: WeatherData;
}

export function ShareButtons({ weatherData }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState<string | null>(null);
  const { toast } = useToast();

  const generateShareText = () => {
    return `🌤️ Cuaca di ${weatherData.location}:
🌡️ ${weatherData.temperature}°C (Terasa ${weatherData.feelsLike || weatherData.temperature}°C)
☁️ ${weatherData.condition}
💧 Kelembaban: ${weatherData.humidity || 'N/A'}%
💨 Angin: ${weatherData.windSpeed || 'N/A'} km/h
${weatherData.rainfall ? `🌧️ Curah hujan: ${weatherData.rainfall} mm` : ''}

Cek cuaca lengkap di: ${window.location.href}`;
  };

  const handleWhatsAppShare = () => {
    try {
      setSharing('whatsapp');
      shareToWhatsApp(weatherData, weatherData.location);
      toast({
        title: "Opening WhatsApp",
        description: "Weather data is ready to share",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Share failed",
        description: "Please try again later",
      });
    } finally {
      setTimeout(() => setSharing(null), 1000);
    }
  };

  const handleTelegramShare = () => {
    try {
      setSharing('telegram');
      shareToTelegram(weatherData, weatherData.location);
      toast({
        title: "Opening Telegram",
        description: "Weather data is ready to share",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Share failed",
        description: "Please try again later",
      });
    } finally {
      setTimeout(() => setSharing(null), 1000);
    }
  };

  const handleCopyLink = async () => {
    try {
      const shareText = generateShareText();
      
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareText);
      } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = shareText;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }

      setCopied(true);
      toast({
        title: "Copied to clipboard",
        description: "Weather information copied to clipboard",
      });

      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Copy failed",
        description: "Please try again or manually copy the data",
      });
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Weather in ${weatherData.location}`,
          text: generateShareText(),
          url: window.location.href,
        });
        
        toast({
          title: "Shared successfully",
          description: "Weather data has been shared",
        });
      } catch (error) {
        // User cancelled sharing or error occurred
        if (error instanceof Error && error.name !== 'AbortError') {
          toast({
            variant: "destructive",
            title: "Share failed",
            description: "Please try using the individual share buttons",
          });
        }
      }
    }
  };

  return (
    <motion.div 
      className="glassmorphism rounded-xl p-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      data-testid="share-buttons-card"
    >
      <h4 className="font-semibold mb-3 text-foreground">Bagikan</h4>
      <div className="space-y-2">
        <Button
          onClick={handleWhatsAppShare}
          disabled={sharing === 'whatsapp'}
          className="w-full p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm disabled:opacity-50"
          data-testid="button-share-whatsapp"
        >
          {sharing === 'whatsapp' ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Opening...
            </>
          ) : (
            <>
              <MessageCircle className="w-4 h-4 mr-2" />
              WhatsApp
            </>
          )}
        </Button>
        
        <Button
          onClick={handleTelegramShare}
          disabled={sharing === 'telegram'}
          className="w-full p-2 bg-blue-400 text-white rounded-lg hover:bg-blue-500 transition-colors text-sm disabled:opacity-50"
          data-testid="button-share-telegram"
        >
          {sharing === 'telegram' ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Opening...
            </>
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" />
              Telegram
            </>
          )}
        </Button>

        <Button
          onClick={handleCopyLink}
          disabled={copied}
          className="w-full p-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm disabled:opacity-50"
          data-testid="button-copy-link"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              Copied!
            </>
          ) : (
            <>
              <Link className="w-4 h-4 mr-2" />
              Copy Text
            </>
          )}
        </Button>

        {/* Native Web Share API button (if supported) */}
        {typeof navigator !== 'undefined' && navigator.share && (
          <Button
            onClick={handleNativeShare}
            className="w-full p-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm"
            data-testid="button-native-share"
          >
            <Send className="w-4 h-4 mr-2" />
            Share
          </Button>
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-border">
        <p className="text-xs text-muted-foreground text-center">
          Bagikan informasi cuaca terkini dengan teman dan keluarga
        </p>
      </div>
    </motion.div>
  );
}
