# Weather Application

## Overview

This is a comprehensive weather application built with React and Express.js, providing real-time weather data, forecasts, and weather alerts for locations across Indonesia. The application features a modern, responsive design with animated backgrounds that change based on weather conditions, supports geolocation-based weather detection, and includes export/sharing capabilities for weather reports.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Radix UI primitives with Shadcn/ui components for consistent design
- **Styling**: Tailwind CSS with CSS variables for theming and dark mode support
- **Animations**: Framer Motion for smooth transitions and weather-based background animations
- **Theme System**: Built-in light/dark mode with weather-responsive background animations

### Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **API Design**: RESTful API with structured error handling and request logging
- **Session Management**: Express sessions for managing user favorites and preferences
- **Weather Data Sources**: Multiple fallback sources including web scraping for robustness
- **Caching Strategy**: In-memory storage with timestamp-based data freshness validation
- **Development Setup**: Vite middleware integration for hot module replacement in development

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Design**: Optimized tables for weather data, forecasts, alerts, and user favorites
- **Migration System**: Drizzle Kit for database schema management and migrations
- **Caching Layer**: Memory-based storage implementation with fallback to database persistence
- **Data Validation**: Zod schemas for runtime type checking and data validation

### Authentication and Authorization
- **Session-Based**: Express sessions for maintaining user preferences and favorite locations
- **No User Accounts**: Simplified approach using session storage for favorite locations
- **CORS Configuration**: Proper cross-origin resource sharing setup for API access

## External Dependencies

### Database and ORM
- **Neon Database**: Serverless PostgreSQL database hosting (@neondatabase/serverless)
- **Drizzle ORM**: Type-safe database queries and migrations (drizzle-orm, drizzle-kit)
- **Connection Pooling**: Built-in connection pooling through Neon's serverless architecture

### Weather Data Sources
- **Primary APIs**: Multiple weather service integrations with automatic failover
- **Web Scraping**: Cheerio for scraping weather data from Indonesian weather websites
- **BMKG Integration**: Support for Indonesia's official meteorological agency data
- **Geolocation Services**: Browser geolocation API with coordinate-based weather lookup

### UI and Design System
- **Component Library**: Extensive Radix UI primitives for accessible components
- **Icon System**: Lucide React icons with weather-specific icon mapping
- **Font Loading**: Google Fonts integration (Inter, DM Sans, Fira Code, Geist Mono)
- **Animation Library**: Framer Motion for smooth transitions and weather animations

### Development and Build Tools
- **Build System**: Vite with React plugin and TypeScript support
- **Development Tools**: Replit-specific plugins for development environment integration
- **Code Quality**: TypeScript strict mode with comprehensive type checking
- **Asset Optimization**: Automatic asset optimization and code splitting through Vite

### Export and Sharing Features
- **PDF Generation**: jsPDF for creating weather report PDFs
- **Image Export**: html2canvas for generating weather widget images
- **Print Support**: Browser-native printing with optimized layouts
- **Social Sharing**: Built-in sharing capabilities for weather data