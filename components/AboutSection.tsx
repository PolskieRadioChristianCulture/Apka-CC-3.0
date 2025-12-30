
import React, { useState } from 'react';

export const AboutSection: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="w-full mt-8 mb-4 px-2">
      <button 
        onClick={() => setIsOpen(true)}
        className="w-full py-4 border border-[#C5A059]/30 rounded-2xl bg-white/5 hover:bg-[#C5A059]/10 transition-all flex items-center justify-center gap-3 group"
      >
        <span className="text-[10px] font-black text-[#C5A059] uppercase tracking-[0.3em] group-hover:scale-110 transition-transform">
          POZNAJMY SIĘ BLIŻEJ
        </span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[2000] bg-black/90 backdrop-blur-2xl flex items-center justify-center p-6 animate-fade-in-scale-up" onClick={() => setIsOpen(false)}>
          <div className="relative w-full max-w-lg bg-white dark:bg-zinc-950 border border-[#C5A059]/20 rounded-[3rem] p-10 sm:p-14 shadow-3xl text-center flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            {/* Close button */}
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute top-6 right-6 p-2 text-zinc-500 hover:text-[#C5A059] transition-colors"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="w-20 h-20 bg-[#C5A059]/10 rounded-full flex items-center justify-center text-3xl mb-8 border border-[#C5A059]/20">
              🔥
            </div>

            <h3 className="text-xl font-black text-zinc-900 dark:text-white uppercase tracking-tighter mb-6">
              Misja <span className="text-[#C5A059]">Christian Culture</span>
            </h3>

            <div className="space-y-6 text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed font-medium">
              <p>
                To miejsce, gdzie wiara spotyka codzienność, a Słowo Boże umacnia serce, myśli i decyzje. 🙏📖
              </p>
              <p>
                Inspirujemy do życia w mocy Słowa, budowania relacji z Bogiem i ludźmi oraz bycia światłem w tym świecie – każdego dnia.
              </p>
              <p className="font-black text-zinc-900 dark:text-white uppercase tracking-tight">
                Jesteś tu nieprzypadkowo. Rozwijaj się, trwaj w wierze i dołącz do misji. 🤍🔥
              </p>
            </div>

            <div className="w-full pt-10 mt-8 border-t border-zinc-100 dark:border-zinc-800 flex flex-col gap-4">
              <a 
                href="https://linktr.ee/christianculture?utm_source=linktree_profile_share&ltsid=09323a90-87ee-4259-89b5-1675acada6e7" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-full py-5 bg-[#C5A059] text-black font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                <span className="text-lg">🗂️</span>
                Wizytówka
              </a>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-[10px] font-black text-zinc-400 uppercase tracking-widest hover:text-[#C5A059] transition-colors mt-2"
              >
                Wróć do aplikacji
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
