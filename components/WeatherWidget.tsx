
import React from 'react';
import { WeatherData } from '../types';

interface WeatherWidgetProps {
  weather: WeatherData | null;
  loading: boolean;
  theme: 'dark' | 'light';
  onLocate: () => void;
  hasLocation: boolean;
}

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({ weather, loading, theme, onLocate, hasLocation }) => {
  if (loading) {
    return (
      <div className="bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/50 rounded-2xl p-4 flex items-center gap-4 animate-pulse h-14 w-40 shadow-sm">
        <div className="w-8 h-8 bg-zinc-200 dark:bg-zinc-800 rounded-lg"></div>
        <div className="flex-1 space-y-1.5">
          <div className="h-2 bg-zinc-200 dark:bg-zinc-800 rounded w-3/4"></div>
          <div className="h-2 bg-zinc-200 dark:bg-zinc-800 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (!hasLocation) {
    return (
      <button 
        onClick={onLocate}
        className="bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/50 rounded-2xl px-4 py-2 flex items-center gap-3 group hover:border-[#C5A059]/50 transition-all duration-300 shadow-sm animate-subtle-bounce"
      >
        <div className="w-8 h-8 bg-[#C5A059]/10 text-[#C5A059] rounded-lg flex items-center justify-center text-sm group-hover:bg-[#C5A059] group-hover:text-black transition-colors">
          📍
        </div>
        <div className="text-left">
          <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Pogoda</p> 
          <p className="text-[10px] font-black dark:text-white uppercase tracking-tighter">Ustal lokalizację</p> 
        </div>
      </button>
    );
  }

  if (!weather) return null;

  return (
    <div className="bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/50 rounded-2xl p-3 flex flex-col gap-1 backdrop-blur-sm group hover:border-[#C5A059]/30 transition-all duration-500 shadow-sm">
      <div className="flex items-center gap-3">
        <div 
          onClick={onLocate}
          title="Odśwież lokalizację" 
          className="w-8 h-8 bg-gradient-to-br from-[#C5A059] to-[#A68043] rounded-lg flex items-center justify-center text-white shadow-lg shadow-[#C5A059]/10 cursor-pointer hover:scale-110 active:scale-95 transition-transform"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <div className="min-w-0">
          <div className="text-[9px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest leading-none mb-0.5 truncate max-w-[100px]">{weather.location}</div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-black text-zinc-900 dark:text-white leading-none">{weather.temperature}</span>
            <span className="text-[9px] text-zinc-500 dark:text-zinc-400 font-bold truncate max-w-[80px] uppercase tracking-tighter">{weather.condition}</span>
          </div>
        </div>
      </div>
    </div>
  );
};