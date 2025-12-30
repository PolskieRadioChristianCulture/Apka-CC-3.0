
import React, { useCallback } from 'react';
import { ToastMessage } from '../types';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  addToast: (message: string, type?: ToastMessage['type']) => void;
  onReturnToTop: () => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({ isOpen, onClose, addToast, onReturnToTop }) => {
  if (!isOpen) return null;

  const copyToClipboard = useCallback((text: string, label: string) => {
    navigator.clipboard.writeText(text);
    addToast(`Skopiowano ${label} do schowka! 📋`, "success");
  }, [addToast]);

  return (
    <div className="fixed inset-0 z-[2000] bg-black/90 backdrop-blur-2xl flex items-center justify-center p-4 animate-fade-in-scale-up" onClick={onClose}>
      <div 
        className="relative w-full max-w-lg bg-white dark:bg-zinc-950 border border-[#C5A059]/20 rounded-[2.5rem] shadow-3xl flex flex-col max-h-[90vh] overflow-hidden" 
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-zinc-500 hover:text-[#C5A059] transition-colors z-10 bg-white/80 dark:bg-black/80 rounded-full backdrop-blur-sm"
          title="Zamknij"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="flex-1 overflow-y-auto p-6 sm:p-10 scrollbar-thin">
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-[#C5A059]/10 rounded-full flex items-center justify-center text-3xl mb-6 border border-[#C5A059]/20 flex-shrink-0">
              💖
            </div>

            <h3 className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white uppercase tracking-tighter mb-4">
              Wesprzyj <span className="text-[#C5A059]">Misję Christian Culture</span>
            </h3>

            <div className="space-y-4 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-medium mb-8">
              <p>
                Twoje wsparcie pozwala nam tworzyć przyszłość chrześcijańskiej technologii i docierać ze Słowem Bożym do każdego serca.
              </p>
              <p className="font-black text-zinc-900 dark:text-white uppercase tracking-tight">
                Dziękujemy za Twoje wsparcie! 🙏
              </p>
            </div>

            <div className="w-full pt-6 border-t border-zinc-100 dark:border-zinc-800 flex flex-col gap-4">
              {/* Numer konta */}
              <div className="flex flex-col items-start p-4 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-left w-full shadow-inner">
                <p className="text-[10px] font-black text-[#C5A059] uppercase tracking-widest mb-1">Konto Bankowe / Revolut</p>
                <p className="text-xs sm:text-sm font-bold dark:text-white mb-2 break-all">48291000060000000005272629</p>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400">Z dopiskiem: „Dar misyjny”</p>
                <button
                  onClick={() => copyToClipboard('48291000060000000005272629', 'numer konta')}
                  className="mt-3 text-[9px] font-black uppercase tracking-widest text-zinc-500 hover:text-[#C5A059] transition-all border border-zinc-200 dark:border-zinc-700 rounded-full px-4 py-1.5"
                >
                  Kopiuj Numer
                </button>
              </div>

              {/* Link Revolut */}
              <div className="flex flex-col items-start p-4 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-left w-full shadow-inner">
                <p className="text-[10px] font-black text-[#C5A059] uppercase tracking-widest mb-1">Revolut Link</p>
                <a 
                  href="https://revolut.me/christianculture" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-xs sm:text-sm font-bold dark:text-white mb-2 break-all hover:underline"
                >
                  revolut.me/christianculture
                </a>
                <button
                  onClick={() => copyToClipboard('https://revolut.me/christianculture', 'link Revolut')}
                  className="mt-3 text-[9px] font-black uppercase tracking-widest text-zinc-500 hover:text-[#C5A059] transition-all border border-zinc-200 dark:border-zinc-700 rounded-full px-4 py-1.5"
                >
                  Kopiuj Link
                </button>
              </div>

              {/* BLIK */}
              <div className="flex flex-col items-start p-4 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-left w-full shadow-inner">
                <p className="text-[10px] font-black text-[#C5A059] uppercase tracking-widest mb-1">BLIK</p>
                <p className="text-xs sm:text-sm font-bold dark:text-white mb-2">537 147 043</p>
                <button
                  onClick={() => copyToClipboard('537147043', 'numer BLIK')}
                  className="mt-3 text-[9px] font-black uppercase tracking-widest text-zinc-500 hover:text-[#C5A059] transition-all border border-zinc-200 dark:border-zinc-700 rounded-full px-4 py-1.5"
                >
                  Kopiuj BLIK
                </button>
              </div>

              <button 
                onClick={onReturnToTop}
                className="w-full py-4 bg-zinc-100 dark:bg-zinc-800 hover:bg-[#C5A059] hover:text-black text-zinc-500 dark:text-zinc-400 font-black text-xs uppercase tracking-widest rounded-xl transition-all mt-4 shadow-sm"
              >
                Wróć do aplikacji
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
