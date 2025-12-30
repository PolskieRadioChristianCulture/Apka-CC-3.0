
import React, { useState, useEffect } from 'react';
import { Prayer, YouTubeChannel } from '../types';
import { AboutSection } from './AboutSection';

interface SidebarProps {
  prayers: Prayer[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  currentDate: Date;
  theme: 'dark' | 'light';
  onThemeToggle: () => void;
  collapsed?: boolean;
  isRadioPlaying: boolean;
  onToggleRadio: () => void;
  onClose?: () => void;
  onShareRadio?: () => void;
  addToast: (message: string, type?: 'info' | 'success' | 'news') => void;
  activeNavItem: 'home' | 'calendar' | 'bible'; // New prop for active navigation item
  setActiveNavItem: (item: 'home' | 'calendar' | 'bible') => void; // New prop for setting active item
  onCalendarNavigate: () => void; // New prop to handle calendar navigation
  eqMode: 'Auto' | 'Vocal' | 'Worship' | 'Gospel'; // New prop for eqMode
  setEqMode: (mode: 'Auto' | 'Vocal' | 'Worship' | 'Gospel') => void; // New prop for setEqMode
}

const YT_CHANNELS: YouTubeChannel[] = [
  {
    id: 'osobowosc-plus',
    name: 'Osobowość Plus',
    url: 'https://www.youtube.com/@osobowo%C5%9B%C4%87PLUS',
    description: 'Rozwój, psychologia i wiara',
    icon: '🧠'
  },
  {
    id: 'cc-tv',
    name: 'Christian Culture TV',
    url: 'https://www.youtube.com/@ChristianCultureTV',
    description: 'Telewizja wartości i kultury',
    icon: '📺'
  },
  {
    id: 'cc-radio-yt',
    name: 'Polskie Radio CC',
    url: 'https://www.youtube.com/@RadioChristianCulture',
    description: 'Transmisje i uwielbienie',
    icon: '📻'
  }
];

const VUMeter: React.FC<{ active: boolean; label: string }> = ({ active, label }) => {
  const [level, setLevel] = useState(0);

  useEffect(() => {
    if (!active) {
      setLevel(0);
      return;
    }
    const interval = setInterval(() => {
      setLevel(Math.random() * 100);
    }, 100);
    return () => clearInterval(interval);
  }, [active]);

  return (
    <div className="flex-1 space-y-2">
      <div className="flex justify-between items-center px-1">
        <span className="text-[7px] font-black text-zinc-600 uppercase tracking-widest">{label}</span>
        <span className="text-[7px] font-mono text-[#C5A059]">{active ? `-${Math.floor(Math.random() * 20)}dB` : '-∞ dB'}</span>
      </div>
      <div className="h-1.5 bg-zinc-900/50 rounded-full overflow-hidden border border-white/5 flex p-[1px]">
        <div 
          className={`h-full rounded-full transition-all duration-150 ease-out ${active ? 'bg-gradient-to-r from-[#C5A059] via-[#C5A059] to-red-500 shadow-[0_0_8px_rgba(197,160,89,0.4)]' : 'bg-zinc-800'}`}
          style={{ width: `${active ? level : 0}%` }}
        />
      </div>
    </div>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({ 
  isRadioPlaying,
  onToggleRadio,
  onClose,
  onShareRadio,
  addToast,
  activeNavItem,
  setActiveNavItem,
  onCalendarNavigate,
  eqMode, // Receive eqMode from props
  setEqMode, // Receive setEqMode from props
}) => {
  const [hdOn, setHdOn] = useState(true);

  const toggleEq = () => {
    const modes: ('Auto' | 'Vocal' | 'Worship' | 'Gospel')[] = ['Auto', 'Vocal', 'Worship', 'Gospel'];
    const currentIndex = modes.indexOf(eqMode);
    const nextIndex = (currentIndex + 1) % modes.length;
    setEqMode(modes[nextIndex]);
  };

  const handleCallNow = () => {
    const phoneNumber = '730958583';
    window.location.href = `tel:${phoneNumber}`;
    addToast(`Łączę z linią modlitwy: ${phoneNumber}`, 'info'); 
  };

  const handleOpenYT = (url: string, name: string) => {
    window.open(url, '_blank');
    addToast(`Otwieram kanał ${name}... 🎬`, "info");
  };

  return (
    <div className="px-8 pb-12 pt-8 flex flex-col h-full bg-white dark:bg-black overflow-y-auto overflow-x-hidden relative">
      <div className="flex items-center justify-between mb-12 flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-[#C5A059] to-[#A68043] rounded-2xl flex items-center justify-center font-black text-black shadow-lg shadow-[#C5A059]/20">CC</div>
          <div>
            <h2 className="text-base font-black dark:text-white uppercase tracking-widest">Twoje Centrum</h2> 
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-tighter">Christian Culture 2026</p> 
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="p-3 text-zinc-400 hover:text-white bg-zinc-100 dark:bg-zinc-900 rounded-xl transition-all shadow-lg active:scale-95" title="Zamknij"> 
             <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        )}
      </div>

      {/* RADIO UNIT */}
      <div className="mb-6 flex-shrink-0">
        <div className="flex justify-between items-center mb-4 px-2">
          <h5 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] flex items-center gap-2">
             <span className={`w-2 h-2 rounded-full border border-black/20 ${isRadioPlaying ? 'bg-red-600 animate-pulse' : 'bg-zinc-800'}`}></span>
             HALLELUYAH RADIO
          </h5>
          <button 
            onClick={onShareRadio}
            className="flex items-center gap-1.5 text-[9px] font-black text-[#C5A059] uppercase tracking-widest hover:text-[#E2B859] transition-all"
            title="Udostępnij"
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
            Udostępnij
          </button>
        </div>
        
        <div className={`relative p-6 rounded-[2.5rem] border transition-all duration-700 ${isRadioPlaying ? 'bg-zinc-900 border-[#C5A059]/40 shadow-2xl' : 'bg-zinc-50 dark:bg-zinc-900/40 border-zinc-100 dark:border-zinc-800'}`}>
           <div className="mb-8 p-4 bg-black/40 backdrop-blur-md rounded-2xl border border-white/5 space-y-4">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="text-[8px] font-black text-zinc-600 uppercase tracking-widest">Źródło</div> 
                  <div className="text-[11px] font-mono text-[#C5A059] tracking-wider uppercase">{isRadioPlaying ? 'polskieradio.cc' : 'Gotowość'}</div> 
                </div>
                <div className="text-right space-y-1">
                  <div className="text-[8px] font-black text-zinc-600 uppercase tracking-widest">Jakość</div> 
                  <div className={`text-[11px] font-mono ${hdOn ? 'text-[#C5A059]' : 'text-zinc-400'}`}>HI-RES</div>
                </div>
              </div>
              <div className="flex gap-4">
                <VUMeter active={isRadioPlaying} label="CH-L" />
                <VUMeter active={isRadioPlaying} label="CH-R" />
              </div>
           </div>

           <div className="flex items-center justify-around">
              <button onClick={toggleEq} className="flex flex-col items-center gap-1">
                <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-[10px] font-black ${eqMode !== 'Auto' ? 'border-[#C5A059] text-[#C5A059]' : 'border-zinc-700 text-zinc-400'}`}>EQ</div>
                <span className="text-[7px] font-black uppercase text-zinc-500">{eqMode === 'Auto' ? 'Auto' : eqMode === 'Vocal' ? 'Wokal' : eqMode === 'Worship' ? 'Uwielbienie' : 'Ewangelia'}</span> 
              </button>

              <button 
                onClick={onToggleRadio}
                className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-500 border-4 ${isRadioPlaying ? 'bg-black border-[#C5A059] scale-110 shadow-[0_0_20px_#C5A059]/20' : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-800'}`}
                title={isRadioPlaying ? "Zatrzymaj radio" : "Odtwórz radio"}
              >
                {isRadioPlaying ? (
                  <div className="flex gap-1.5"><div className="w-1.5 h-6 bg-[#C5A059] rounded-full"></div><div className="w-1.5 h-6 bg-[#C5A059] rounded-full"></div></div>
                ) : (
                  <svg className="w-8 h-8 text-zinc-400 translate-x-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                )}
              </button>

              <button onClick={() => setHdOn(!hdOn)} className="flex flex-col items-center gap-1">
                <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-[10px] font-black ${hdOn ? 'border-[#C5A059] text-[#C5A059]' : 'border-zinc-700 text-zinc-400'}`}>HD</div>
                <span className="text-[7px] font-black uppercase text-zinc-500">{hdOn ? 'Włączony' : 'Wyłączony'}</span> 
              </button>
           </div>
        </div>
      </div>

      {/* YOUTUBE CHANNELS UNIT */}
      <div className="mb-12 flex-shrink-0">
        <h5 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-4 px-2">
          KANAŁY YOUTUBE
        </h5>
        <div className="grid grid-cols-1 gap-3">
          {YT_CHANNELS.map(channel => (
            <button
              key={channel.id}
              onClick={() => handleOpenYT(channel.url, channel.name)}
              className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-100 dark:border-zinc-800 hover:border-[#C5A059]/50 transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-black flex items-center justify-center text-lg shadow-inner group-hover:scale-110 transition-transform">
                {channel.icon}
              </div>
              <div className="text-left">
                <div className="text-xs font-black dark:text-white uppercase tracking-tight group-hover:text-[#C5A059] transition-colors">{channel.name}</div>
                <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-tighter">{channel.description}</div>
              </div>
              <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                <svg className="w-4 h-4 text-[#C5A059]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7-7 7M3 12h18" />
                </svg>
              </div>
            </button>
          ))}
        </div>
      </div>

      <nav className="space-y-2 mb-12 flex-shrink-0">
        <button 
          onClick={() => { setActiveNavItem('home'); onClose?.(); }}
          className={`w-full flex items-center gap-5 px-6 py-5 rounded-2xl ${activeNavItem === 'home' ? 'bg-zinc-100 dark:bg-zinc-900 text-[#C5A059]' : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900'}`}
        >
          <span className="text-2xl">🏠</span>
          <span className="text-sm font-black tracking-tight">Tablica Główna</span> 
        </button>
        <button 
          onClick={() => { setActiveNavItem('calendar'); onCalendarNavigate(); onClose?.(); }}
          className={`w-full flex items-center gap-5 px-6 py-5 rounded-2xl ${activeNavItem === 'calendar' ? 'bg-zinc-100 dark:bg-zinc-900 text-[#C5A059]' : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900'}`}
        >
          <span className="text-2xl">📅</span>
          <span className="text-sm font-black tracking-tight">Duchowy Kalendarz</span> 
        </button>
        <button 
          onClick={() => { setActiveNavItem('bible'); addToast("Moduł Biblii 2026 wkrótce dostępny. 📖", "info"); onClose?.(); }} 
          className={`w-full flex items-center gap-5 px-6 py-5 rounded-2xl ${activeNavItem === 'bible' ? 'bg-zinc-100 dark:bg-zinc-900 text-[#C5A059]' : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900'}`}
        >
          <span className="text-2xl">📖</span>
          <span className="text-sm font-black tracking-tight">Biblia (Rok 2026)</span> 
        </button>
      </nav>

      <div className="mt-auto pt-8">
        <div className="p-8 bg-zinc-900 rounded-[2.5rem] border border-zinc-800 text-center shadow-2xl">
          <p className="text-[10px] font-black text-[#C5A059] uppercase tracking-[0.3em] mb-4">Linia Modlitwy</p> 
          <a href="tel:730958583" className="text-2xl font-black text-white block mb-6 tracking-tighter">730 958 583</a>
          <button 
            onClick={handleCallNow} // Call handler
            className="w-full py-4 bg-[#C5A059] text-black font-black text-[11px] uppercase tracking-widest rounded-2xl"
          >
            Połącz teraz
          </button>
        </div>
      </div>

      {/* Poznajmy się bliżej SECTION */}
      <AboutSection />

      {/* Footer for Left Panel */}
      <footer className="py-4 text-center text-zinc-500 dark:text-zinc-600 text-xs flex-shrink-0">
        Created by NAZIR 2025
      </footer>
    </div>
  );
};
