
import React, { useState } from 'react';
import { MONTH_NAMES_PL, DAY_NAMES_PL, DailyNote, Prayer } from '../types';

interface CalendarProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  onDateDoubleClick: (date: Date) => void;
  notes: DailyNote[];
  prayers?: Prayer[];
  theme: 'dark' | 'light';
}

// Helper function to get local date string YYYY-MM-DD
const getLocalDateString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const Calendar: React.FC<CalendarProps> = ({ selectedDate, onDateSelect, notes, prayers = [] }) => {
  const [viewMode, setViewMode] = useState<'month' | 'week'>('week');
  const [viewDate, setViewDate] = useState(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const getDaysArray = () => {
    if (viewMode === 'month') {
      const firstDayOfMonth = new Date(year, month, 1);
      // getDay() returns 0 for Sunday, which directly matches our DAY_NAMES_PL[0] (Niedziela)
      // This ensures Sunday is the first column.
      let startDayIndex = firstDayOfMonth.getDay(); 
      
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const prevMonthDays = new Date(year, month, 0).getDate();
      const arr = [];

      for (let i = startDayIndex; i > 0; i--) {
        arr.push({ day: prevMonthDays - i + 1, month: month - 1, current: false, year: year });
      }
      for (let i = 1; i <= daysInMonth; i++) {
        arr.push({ day: i, month: month, current: true, year: year });
      }
      const remaining = 42 - arr.length;
      for (let i = 1; i <= remaining; i++) {
        arr.push({ day: i, month: month + 1, current: false, year: year });
      }
      return arr;
    } else {
      const startOfWeek = new Date(selectedDate);
      const day = selectedDate.getDay(); // 0 for Sunday
      // Set to the most recent Sunday (Biblical start of week)
      startOfWeek.setDate(selectedDate.getDate() - day);
      
      const arr = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        arr.push({ day: d.getDate(), month: d.getMonth(), current: true, year: d.getFullYear() });
      }
      return arr;
    }
  };

  const daysArray = getDaysArray();

  const isToday = (day: number, m: number, y: number) => {
    const today = new Date();
    return today.getDate() === day && today.getMonth() === m && today.getFullYear() === y;
  };

  const isSelected = (day: number, m: number, y: number) => {
    return selectedDate.getDate() === day && selectedDate.getMonth() === m && selectedDate.getFullYear() === y;
  };

  const getDayStats = (day: number, m: number, y: number) => {
    // Construct local date for checking
    const d = new Date(y, m, day);
    const dStr = getLocalDateString(d);
    
    const hasNote = notes.some(n => n.date === dStr && n.content.trim().length > 0);
    const dayPrayers = prayers.filter(p => p.date === dStr).length;
    return { hasNote, dayPrayers };
  };

  // Roman numerals for days: Sunday=I, ..., Saturday=VII
  const ROMAN_DAYS = ["I", "II", "III", "IV", "V", "VI", "VII"];

  return (
    <div className="w-full animate-fade-in">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight uppercase italic">
            {viewMode === 'month' ? MONTH_NAMES_PL[month] : 'Twój Tydzień'} 
          </h2>
          <button 
            onClick={() => setViewMode(viewMode === 'month' ? 'week' : 'month')}
            className="text-[10px] font-black text-[#C5A059] uppercase tracking-[0.2em] hover:underline mt-1"
          >
            {viewMode === 'month' ? '⚡ POWRÓT DO TYGODNIA' : '📅 ROZWIŃ MIESIĄC'} 
          </button>
        </div>
        
        <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-900/50 p-1.5 rounded-2xl border border-zinc-200 dark:border-zinc-800">
          <button onClick={() => setViewDate(new Date(year, month - 1, 1))} className={`p-2 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-xl transition-all ${viewMode === 'week' ? 'hidden' : ''}`}><svg className="w-4 h-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg></button>
          <button onClick={() => onDateSelect(new Date())} className="px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-zinc-500 hover:text-[#C5A059]">Dziś</button> 
          <button onClick={() => setViewDate(new Date(year, month + 1, 1))} className={`p-2 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-xl transition-all ${viewMode === 'week' ? 'hidden' : ''}`}><svg className="w-4 h-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg></button>
        </div>
      </div>

      <div className="grid grid-cols-7 mb-4">
        {DAY_NAMES_PL.map((day, idx) => (
          <div key={day} className={`flex flex-col items-center justify-end pb-2 ${idx === 5 ? 'text-emerald-500' : idx === 6 ? 'text-red-600' : 'text-zinc-500'}`}>
            <span className="text-[9px] font-black uppercase tracking-[0.2em]">{day.substring(0, 3).toUpperCase()}</span>
            <span className="text-[7px] font-serif font-bold opacity-60 mt-0.5">{ROMAN_DAYS[idx]}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2 md:gap-4">
        {daysArray.map((item, idx) => {
          const selected = isSelected(item.day, item.month, item.year);
          const stats = getDayStats(item.day, item.month, item.year);
          const today = isToday(item.day, item.month, item.year);
          
          // Sunday is index 0 in our layout (DAY_NAMES_PL)
          // Friday is index 5
          // Saturday is index 6
          
          const isFriday = idx % 7 === 5;
          const isSaturday = idx % 7 === 6;
          
          return (
            <button
              key={`${item.year}-${item.month}-${item.day}-${idx}`}
              onClick={() => onDateSelect(new Date(item.year, item.month, item.day))}
              className={`
                group relative flex flex-col items-center justify-center rounded-[1.5rem] md:rounded-[2.5rem] transition-all duration-500
                ${viewMode === 'month' ? 'h-20 md:h-28' : 'h-32 md:h-48'}
                ${item.current ? 'opacity-100' : 'opacity-10 pointer-events-none'}
                ${selected ? 'bg-[#C5A059] text-black shadow-2xl scale-105 z-20' : 'bg-white dark:bg-black/40 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'}
                ${today && !selected ? 'ring-2 ring-[#C5A059] ring-offset-2 dark:ring-offset-black' : ''}
                ${isFriday && !selected ? 'bg-emerald-500/5 border-emerald-500/10' : ''}
                ${isSaturday && !selected ? 'bg-red-500/5 border-red-500/10' : ''}
                hover:scale-[1.03] active:scale-95
              `}
            >
              <div className="absolute top-2 right-3 md:top-3 md:right-4 opacity-30 text-[8px] font-black">
                 {ROMAN_DAYS[idx % 7]}
              </div>

              <span className={`text-xl md:text-3xl font-black tracking-tighter transition-transform duration-500 ${selected ? 'scale-110' : ''} ${isFriday && !selected ? 'text-emerald-600' : isSaturday && !selected ? 'text-red-600' : ''}`}>
                {item.day}
              </span>

              <div className="absolute bottom-4 flex gap-1.5">
                {stats.hasNote && <div className={`w-1.5 h-1.5 rounded-full ${selected ? 'bg-black' : 'bg-[#C5A059] shadow-[0_0_8px_#C5A059]'}`} />}
                {stats.dayPrayers > 0 && <div className={`w-1.5 h-1.5 rounded-full ${selected ? 'bg-black/40' : 'bg-zinc-500'}`} />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
