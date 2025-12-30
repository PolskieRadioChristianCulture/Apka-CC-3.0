
import React from 'react';
import { UserPersona, ToastMessage } from '../types';
import { UserPersonaSelector } from './UserPersonaSelector';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userPersona: UserPersona;
  onUpdateUserPersona: (persona: UserPersona) => void;
  addToast: (message: string, type?: ToastMessage['type']) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, 
  onClose, 
  userPersona,
  onUpdateUserPersona,
  addToast,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1001] bg-black/90 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-12 animate-fade-in-scale-up">
      <div className="relative w-full max-w-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800/50 rounded-[3rem] p-10 sm:p-14 shadow-3xl flex flex-col overflow-hidden">
        {/* Decorative corner element */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#C5A059]/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="flex justify-between items-center mb-10 flex-shrink-0 relative z-10">
          <div>
            <h2 className="text-2xl font-black text-zinc-900 dark:text-white uppercase tracking-tighter">Profil <span className="text-[#C5A059]">Użytkownika</span></h2>
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mt-1">Ustawienia Twojej tożsamości w aplikacji</p>
          </div>
          <button
            onClick={onClose}
            className="p-3 bg-zinc-100 dark:bg-zinc-900 rounded-full text-zinc-500 shadow-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-all hover:text-[#C5A059] active:scale-90"
            title="Zamknij"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="space-y-8 relative z-10 overflow-y-auto pr-2 scrollbar-thin">
          <div className="bg-[#C5A059]/5 rounded-2xl p-5 border border-[#C5A059]/10">
            <p className="text-zinc-700 dark:text-zinc-400 text-xs leading-relaxed italic">
              "Ja zaś i dom mój służyć będziemy Panu." — Jozuego 24:15. <br/><br/>
              Dostosuj to, jak aplikacja Christian Culture powinna się do Ciebie zwracać. Twoje dane pomagają asystentowi AI w personalizacji duchowych porad.
            </p>
          </div>

          <UserPersonaSelector 
            userPersona={userPersona} 
            onUpdatePersona={onUpdateUserPersona} 
            addToast={addToast}
          />

          <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800 flex justify-center">
            <button
              onClick={onClose}
              className="text-[10px] font-black text-zinc-400 uppercase tracking-widest hover:text-[#C5A059] transition-colors"
            >
              Wróć do planera
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
