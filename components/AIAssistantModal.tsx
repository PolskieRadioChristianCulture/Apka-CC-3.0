
import React from 'react';
import { AISuggestion, AISuggestionType, BibleVerse, UserGender } from '../types';

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (type: AISuggestionType, dailyVerseContext: BibleVerse | null, userName: string, userGender: UserGender) => void;
  suggestions: AISuggestion[];
  loading: boolean;
  dailyVerseContext: BibleVerse | null;
  userName: string; // New prop for user name
  userGender: UserGender; // New prop for user gender
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({ 
  isOpen, 
  onClose, 
  onGenerate, 
  suggestions, 
  loading,
  dailyVerseContext,
  userName,
  userGender,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1001] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 sm:p-12 animate-fade-in-scale-up">
      <div className="relative w-full max-w-4xl h-full sm:h-[90vh] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[3rem] p-8 sm:p-12 shadow-2xl flex flex-col">
        <div className="flex justify-between items-center mb-8 flex-shrink-0">
          <h2 className="text-2xl font-black text-zinc-900 dark:text-white uppercase tracking-tighter">Asystent <span className="text-[#C5A059]">Uświęcenia i Misji CC</span></h2>
          <button
            onClick={onClose}
            className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-full text-zinc-500 shadow-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            title="Zamknij"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 space-y-8 scrollbar-thin">
          <p className="text-zinc-700 dark:text-zinc-300 mb-6 leading-relaxed italic">
            Wybierz kategorię, aby otrzymać inspirujące sugestie od asystenta AI, które pomogą Ci w Twojej duchowej podróży i misji Christian Culture.
            Sugestie są generowane na podstawie Słowa Bożego i misji Christian Culture, z uwzględnieniem wersetu dnia.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-8 flex-shrink-0">
            <button
              onClick={() => onGenerate('sanctification', dailyVerseContext, userName, userGender)}
              className="flex-1 px-8 py-5 bg-[#C5A059] text-black font-black text-xs uppercase tracking-widest rounded-xl shadow-md hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
              disabled={loading}
            >
              {loading && suggestions.some(s => s.type === 'sanctification') ? (
                 <svg className="animate-spin h-4 w-4 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                 </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
              )}
              {loading && suggestions.some(s => s.type === 'sanctification') ? "Generuję..." : "Uświęcenie Osobiste"}
            </button>
            <button
              onClick={() => onGenerate('evangelism', dailyVerseContext, userName, userGender)}
              className="flex-1 px-8 py-5 bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-black text-xs uppercase tracking-widest rounded-xl shadow-md hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
              disabled={loading}
            >
              {loading && suggestions.some(s => s.type === 'evangelism') ? (
                 <svg className="animate-spin h-4 w-4 text-[#C5A059]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                 </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 2.25l-2 1m2-1l2 1m-2-1v10.125m-3.75-2.25H10m-2.25-4.5H9m5.25 4.5H12m2.25-4.5H13.5M12 21h.007M12 18h.007M12 15h.007" /></svg> // Megaphone/share icon
              )}
              {loading && suggestions.some(s => s.type === 'evangelism') ? "Generuję..." : "Dzielenie się Ewangelią"}
            </button>
          </div>

          {loading && suggestions.length === 0 && (
            <div className="flex items-center justify-center p-8 text-zinc-500 italic">
              <svg className="animate-spin h-8 w-8 mr-3 text-[#C5A059]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Asystent AI myśli...
            </div>
          )}

          {suggestions.length > 0 && (
            <div className="space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Wygenerowane Sugestie:</h3>
              {suggestions.map((s) => (
                <div key={s.id} className="bg-zinc-50 dark:bg-zinc-800 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-700 shadow-lg">
                  <h4 className="text-lg font-bold text-[#C5A059] mb-2">{s.title}</h4>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{s.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};