import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export interface ExportOptions {
  filename?: string;
  format?: 'png' | 'jpeg' | 'pdf';
  quality?: number;
  width?: number;
  height?: number;
}

export async function exportWeatherWidget(
  elementId: string, 
  options: ExportOptions = {}
): Promise<void> {
  const {
    filename = 'weather-report',
    format = 'png',
    quality = 0.95,
    width,
    height
  } = options;

  try {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error(`Element with id '${elementId}' not found`);
    }

    // Create canvas from the element
    const canvas = await html2canvas(element, {
      backgroundColor: null,
      scale: 2, // Higher resolution
      logging: false,
      useCORS: true,
      allowTaint: true,
      width: width,
      height: height,
    });

    if (format === 'pdf') {
      await exportToPDF(canvas, filename);
    } else {
      await exportToImage(canvas, format, filename, quality);
    }
  } catch (error) {
    console.error('Export failed:', error);
    throw new Error('Failed to export weather data. Please try again.');
  }
}

async function exportToImage(
  canvas: HTMLCanvasElement, 
  format: 'png' | 'jpeg', 
  filename: string, 
  quality: number
): Promise<void> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to create image blob'));
          return;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}.${format}`;
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
        resolve();
      },
      `image/${format}`,
      quality
    );
  });
}

async function exportToPDF(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  
  const imgWidth = canvas.width;
  const imgHeight = canvas.height;
  
  const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
  const finalWidth = imgWidth * ratio;
  const finalHeight = imgHeight * ratio;
  
  const x = (pdfWidth - finalWidth) / 2;
  const y = (pdfHeight - finalHeight) / 2;

  pdf.addImage(imgData, 'PNG', x, y, finalWidth, finalHeight);
  pdf.save(`${filename}.pdf`);
}

export function shareToWhatsApp(weatherData: any, location: string): void {
  const text = `🌤️ Cuaca di ${location}:
🌡️ ${weatherData.temperature}°C (Terasa ${weatherData.feelsLike}°C)
☁️ ${weatherData.condition}
💧 Kelembaban: ${weatherData.humidity}%
💨 Angin: ${weatherData.windSpeed} km/h
🌧️ Curah hujan: ${weatherData.rainfall || 0} mm

Cek cuaca lengkap di: ${window.location.href}`;

  const encodedText = encodeURIComponent(text);
  const whatsappUrl = `https://wa.me/?text=${encodedText}`;
  
  window.open(whatsappUrl, '_blank');
}

export function shareToTelegram(weatherData: any, location: string): void {
  const text = `🌤️ Weather in ${location}:
🌡️ ${weatherData.temperature}°C (Feels like ${weatherData.feelsLike}°C)
☁️ ${weatherData.condition}
💧 Humidity: ${weatherData.humidity}%
💨 Wind: ${weatherData.windSpeed} km/h
🌧️ Rainfall: ${weatherData.rainfall || 0} mm

Check full weather at: ${window.location.href}`;

  const encodedText = encodeURIComponent(text);
  const telegramUrl = `https://telegram.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodedText}`;
  
  window.open(telegramUrl, '_blank');
}

export function generateWidgetEmbedCode(
  location: string, 
  options: { 
    width?: number; 
    height?: number; 
    theme?: 'light' | 'dark';
    showForecast?: boolean;
  } = {}
): string {
  const { 
    width = 300, 
    height = 400, 
    theme = 'light',
    showForecast = false 
  } = options;

  const baseUrl = window.location.origin;
  const widgetUrl = `${baseUrl}/widget?location=${encodeURIComponent(location)}&theme=${theme}&forecast=${showForecast}`;

  return `<!-- WeatherIndo Widget -->
<iframe 
  src="${widgetUrl}"
  width="${width}"
  height="${height}"
  frameborder="0"
  scrolling="no"
  style="border: none; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);"
  title="Weather Widget for ${location}">
</iframe>
<p style="font-size: 12px; color: #666; margin-top: 8px;">
  Powered by <a href="${baseUrl}" target="_blank" style="color: #3B82F6; text-decoration: none;">WeatherIndo</a>
</p>`;
}

export function copyWidgetCodeToClipboard(code: string): Promise<void> {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(code);
  } else {
    // Fallback for older browsers
    return new Promise((resolve, reject) => {
      const textArea = document.createElement('textarea');
      textArea.value = code;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      
      try {
        document.execCommand('copy');
        document.body.removeChild(textArea);
        resolve();
      } catch (error) {
        document.body.removeChild(textArea);
        reject(error);
      }
    });
  }
}

// Format weather data for printing
export function formatWeatherForPrint(weatherData: any, forecast: any[]): string {
  const currentDate = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  let printContent = `
    <div style="font-family: Inter, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px;">
      <header style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #e5e7eb; padding-bottom: 20px;">
        <h1 style="color: #1f2937; margin: 0;">WeatherIndo Report</h1>
        <p style="color: #6b7280; margin: 5px 0;">Generated on ${currentDate}</p>
      </header>

      <section style="margin-bottom: 30px;">
        <h2 style="color: #374151; border-bottom: 1px solid #d1d5db; padding-bottom: 10px;">Current Weather</h2>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 20px;">
          <div>
            <h3 style="color: #1f2937; margin: 0 0 10px 0;">${weatherData.location}</h3>
            <p style="font-size: 2em; font-weight: bold; color: #3b82f6; margin: 0;">${weatherData.temperature}°C</p>
            <p style="color: #6b7280; margin: 5px 0;">${weatherData.condition}</p>
            <p style="color: #6b7280; margin: 0;">Feels like ${weatherData.feelsLike}°C</p>
          </div>
          <div>
            <ul style="list-style: none; padding: 0; margin: 0;">
              <li style="margin-bottom: 8px;"><strong>Humidity:</strong> ${weatherData.humidity}%</li>
              <li style="margin-bottom: 8px;"><strong>Wind Speed:</strong> ${weatherData.windSpeed} km/h</li>
              <li style="margin-bottom: 8px;"><strong>Pressure:</strong> ${weatherData.pressure} hPa</li>
              <li style="margin-bottom: 8px;"><strong>Visibility:</strong> ${weatherData.visibility} km</li>
              <li style="margin-bottom: 8px;"><strong>UV Index:</strong> ${weatherData.uvIndex || 'N/A'}</li>
              <li style="margin-bottom: 8px;"><strong>Rainfall:</strong> ${weatherData.rainfall || 0} mm</li>
            </ul>
          </div>
        </div>
      </section>
  `;

  if (forecast && forecast.length > 0) {
    printContent += `
      <section>
        <h2 style="color: #374151; border-bottom: 1px solid #d1d5db; padding-bottom: 10px;">7-Day Forecast</h2>
        <div style="margin-top: 20px;">
    `;

    forecast.forEach((day, index) => {
      const dayName = index === 0 ? 'Today' : 
                     index === 1 ? 'Tomorrow' : 
                     new Date(day.date).toLocaleDateString('en-US', { weekday: 'long' });
      
      printContent += `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #f3f4f6;">
          <div style="flex: 1;">
            <strong>${dayName}</strong>
            <p style="color: #6b7280; margin: 0; font-size: 0.9em;">${day.description}</p>
          </div>
          <div style="text-align: center; flex: 1;">
            <span style="color: #374151;">${day.condition}</span>
          </div>
          <div style="text-align: right; flex: 1;">
            <span style="font-weight: bold;">${day.temperatureHigh}°</span>
            <span style="color: #6b7280;"> / ${day.temperatureLow}°</span>
            <p style="margin: 0; font-size: 0.8em; color: #3b82f6;">${day.chanceOfRain}% rain</p>
          </div>
        </div>
      `;
    });

    printContent += `
        </div>
      </section>
    `;
  }

  printContent += `
      <footer style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 0.9em;">
        <p>Data provided by WeatherIndo • Weather data from BMKG, OpenWeatherMap, and other reliable sources</p>
        <p>Visit <strong>weatherindo.com</strong> for real-time weather updates</p>
      </footer>
    </div>
  `;

  return printContent;
}

export function printWeatherReport(weatherData: any, forecast: any[] = []): void {
  const printContent = formatWeatherForPrint(weatherData, forecast);
  
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    throw new Error('Unable to open print window. Please check your popup blocker settings.');
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Weather Report - ${weatherData.location}</title>
        <meta charset="utf-8">
        <style>
          @media print {
            body { margin: 0; padding: 0; }
            .no-print { display: none !important; }
          }
        </style>
      </head>
      <body>
        ${printContent}
      </body>
    </html>
  `);

  printWindow.document.close();
  
  // Wait for content to load then print
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 500);
}
