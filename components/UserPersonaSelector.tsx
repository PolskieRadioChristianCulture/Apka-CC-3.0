
import React, { useState, useEffect, useCallback } from 'react';
import { UserPersona, UserGender, ToastMessage } from '../types';

interface UserPersonaSelectorProps {
  userPersona: UserPersona;
  onUpdatePersona: (persona: UserPersona) => void;
  addToast: (message: string, type?: ToastMessage['type']) => void;
}

export const UserPersonaSelector: React.FC<UserPersonaSelectorProps> = ({ userPersona, onUpdatePersona, addToast }) => {
  const [localName, setLocalName] = useState(userPersona.name);
  const [localGender, setLocalGender] = useState<UserGender>(userPersona.gender);
  const [isEditing, setIsEditing] = useState(!userPersona.name); // Default to editing if no name set

  // Sync local state with props when userPersona changes
  useEffect(() => {
    setLocalName(userPersona.name);
    setLocalGender(userPersona.gender);
  }, [userPersona]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalName(e.target.value);
  };

  const handleGenderChange = (val: UserGender) => {
    if (!isEditing) return;
    setLocalGender(val);
  };

  const handleSave = useCallback(() => {
    if (!localName.trim()) {
      addToast("Proszę podać imię.", "info");
      return;
    }
    onUpdatePersona({ name: localName, gender: localGender });
    setIsEditing(false);
    addToast("Ustawienia personalizacji zapisane!", "success");
  }, [localName, localGender, onUpdatePersona, addToast]);

  const handleEdit = useCallback(() => {
    setIsEditing(true);
  }, []);

  return (
    <div className="w-full space-y-6">
      {/* 1. Wybór płci */}
      <div className="space-y-3">
        <label className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-[0.2em] block">
          Płeć
        </label>
        <div className="flex gap-3">
          <button
            onClick={() => handleGenderChange('male')}
            disabled={!isEditing}
            className={`flex-1 py-3 px-4 rounded-xl border font-bold text-xs transition-all flex items-center justify-center gap-2 ${
              localGender === 'male'
                ? 'bg-[#C5A059] border-[#C5A059] text-black shadow-lg shadow-[#C5A059]/20'
                : 'bg-zinc-50 dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-800 text-zinc-500'
            } ${!isEditing ? 'opacity-80 cursor-not-allowed' : 'hover:scale-[1.02] active:scale-95'}`}
          >
            <span>🧔</span> Mężczyzna
          </button>
          <button
            onClick={() => handleGenderChange('female')}
            disabled={!isEditing}
            className={`flex-1 py-3 px-4 rounded-xl border font-bold text-xs transition-all flex items-center justify-center gap-2 ${
              localGender === 'female'
                ? 'bg-[#C5A059] border-[#C5A059] text-black shadow-lg shadow-[#C5A059]/20'
                : 'bg-zinc-50 dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-800 text-zinc-500'
            } ${!isEditing ? 'opacity-80 cursor-not-allowed' : 'hover:scale-[1.02] active:scale-95'}`}
          >
            <span>👩</span> Kobieta
          </button>
        </div>
      </div>

      {/* 2. Imię */}
      <div className="space-y-3">
        <label className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-[0.2em] block">
          Twoje Imię
        </label>
        <div className={`relative group transition-all duration-300 ${isEditing ? 'scale-[1.01]' : ''}`}>
          <input
            type="text"
            value={localName}
            onChange={handleNameChange}
            disabled={!isEditing}
            placeholder="Np. Czarek..."
            className={`w-full py-4 px-6 rounded-2xl border text-sm font-bold transition-all focus:ring-2 focus:ring-[#C5A059] focus:outline-none ${
              isEditing
                ? 'bg-white dark:bg-black border-zinc-200 dark:border-zinc-700 dark:text-white'
                : 'bg-zinc-100 dark:bg-zinc-900 border-transparent dark:text-zinc-400 cursor-not-allowed'
            }`}
          />
          {!isEditing && (
            <div className="absolute inset-0 bg-transparent cursor-not-allowed" title="Kliknij Edytuj, aby zmienić" />
          )}
        </div>
      </div>

      {/* 3. Przyciski akcji */}
      <div className="flex gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
        <button
          onClick={handleSave}
          disabled={!isEditing}
          className={`flex-1 py-4 bg-[#C5A059] text-black font-black text-[11px] uppercase tracking-widest rounded-2xl shadow-xl transition-all ${
            isEditing ? 'hover:scale-[1.03] active:scale-95' : 'opacity-40 grayscale cursor-not-allowed'
          }`}
        >
          Zapisz Zmiany
        </button>
        <button
          onClick={handleEdit}
          className={`flex-1 py-4 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-black text-[11px] uppercase tracking-widest rounded-2xl border border-zinc-200 dark:border-zinc-700 transition-all ${
            !isEditing ? 'hover:scale-[1.03] active:scale-95 bg-white dark:bg-zinc-900' : 'opacity-50'
          }`}
        >
          {isEditing ? 'W Edycji' : 'Edytuj Profil'}
        </button>
      </div>
    </div>
  );
};
