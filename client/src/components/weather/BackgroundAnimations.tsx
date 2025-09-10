import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface BackgroundAnimationsProps {
  weatherCondition: string;
  isNight: boolean;
  children: React.ReactNode;
}

export function BackgroundAnimations({ weatherCondition, isNight, children }: BackgroundAnimationsProps) {
  const [backgroundClass, setBackgroundClass] = useState('weather-bg-sunny');

  useEffect(() => {
    const condition = weatherCondition.toLowerCase();
    
    if (isNight) {
      setBackgroundClass('weather-bg-night');
    } else if (condition.includes('rain') || condition.includes('hujan') || condition.includes('drizzle') || condition.includes('gerimis')) {
      setBackgroundClass('weather-bg-rainy');
    } else if (condition.includes('cloud') || condition.includes('berawan') || condition.includes('mendung')) {
      setBackgroundClass('weather-bg-cloudy');
    } else if (condition.includes('snow') || condition.includes('salju')) {
      setBackgroundClass('weather-bg-snowy');
    } else {
      setBackgroundClass('weather-bg-sunny');
    }
  }, [weatherCondition, isNight]);

  return (
    <div className={`min-h-screen transition-all duration-1000 ${backgroundClass}`}>
      <RainAnimation 
        active={weatherCondition.toLowerCase().includes('rain') || weatherCondition.toLowerCase().includes('hujan')} 
      />
      <SnowAnimation 
        active={weatherCondition.toLowerCase().includes('snow') || weatherCondition.toLowerCase().includes('salju')} 
      />
      <CloudAnimation 
        active={weatherCondition.toLowerCase().includes('cloud') || weatherCondition.toLowerCase().includes('berawan')} 
      />
      {children}
    </div>
  );
}

interface RainAnimationProps {
  active: boolean;
}

function RainAnimation({ active }: RainAnimationProps) {
  const [rainDrops, setRainDrops] = useState<Array<{ id: number; left: number; animationDuration: number; delay: number }>>([]);

  useEffect(() => {
    if (active) {
      const drops = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        animationDuration: Math.random() * 0.5 + 0.5,
        delay: Math.random() * 2,
      }));
      setRainDrops(drops);
    } else {
      setRainDrops([]);
    }
  }, [active]);

  if (!active) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-0" data-testid="rain-animation">
      <AnimatePresence>
        {rainDrops.map((drop) => (
          <motion.div
            key={drop.id}
            className="absolute w-0.5 h-5 bg-gradient-to-b from-transparent to-blue-400"
            style={{
              left: `${drop.left}%`,
            }}
            initial={{ y: -100, opacity: 0 }}
            animate={{ 
              y: window.innerHeight + 100, 
              opacity: [0, 1, 1, 0] 
            }}
            transition={{
              duration: drop.animationDuration,
              delay: drop.delay,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

interface SnowAnimationProps {
  active: boolean;
}

function SnowAnimation({ active }: SnowAnimationProps) {
  const [snowFlakes, setSnowFlakes] = useState<Array<{ id: number; left: number; size: number; animationDuration: number; delay: number }>>([]);

  useEffect(() => {
    if (active) {
      const flakes = Array.from({ length: 30 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: Math.random() * 4 + 2,
        animationDuration: Math.random() * 3 + 2,
        delay: Math.random() * 3,
      }));
      setSnowFlakes(flakes);
    } else {
      setSnowFlakes([]);
    }
  }, [active]);

  if (!active) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-0" data-testid="snow-animation">
      <AnimatePresence>
        {snowFlakes.map((flake) => (
          <motion.div
            key={flake.id}
            className="absolute rounded-full bg-white opacity-80"
            style={{
              left: `${flake.left}%`,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
            }}
            initial={{ y: -10, opacity: 0 }}
            animate={{ 
              y: window.innerHeight + 10, 
              opacity: [0, 0.8, 0.8, 0],
              x: [0, 30, -30, 0] // Gentle swaying motion
            }}
            transition={{
              duration: flake.animationDuration,
              delay: flake.delay,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

interface CloudAnimationProps {
  active: boolean;
}

function CloudAnimation({ active }: CloudAnimationProps) {
  if (!active) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-0" data-testid="cloud-animation">
      <motion.div
        className="absolute top-10 left-0 w-32 h-20 bg-white/20 rounded-full"
        animate={{
          x: [0, 100, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear"
        }}
      />
      <motion.div
        className="absolute top-32 right-0 w-24 h-16 bg-white/15 rounded-full"
        animate={{
          x: [0, -80, 0],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "linear"
        }}
      />
      <motion.div
        className="absolute top-64 left-1/4 w-20 h-12 bg-white/10 rounded-full"
        animate={{
          x: [0, 60, 0],
          y: [0, -10, 0],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
    </div>
  );
}
