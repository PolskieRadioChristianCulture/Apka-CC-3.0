
import React, { useState, useEffect, useCallback } from 'react';
import { Prayer, MONTH_NAMES_GENITIVE_PL, DAY_NAMES_PL, SpiritualGoal, DailyGoalProgress, ToastMessage, StrategicStep, BibleVerse, UserPersona } from '../types';

interface DailyDetailProps {
  date: Date;
  prayers: Prayer[];
  note: string;
  noteReminderTime?: string;
  reflection: string;
  dailyVersePrayer: string;
  dailyVerseApplication: string;
  onAddPrayer: (content: string, time?: string) => void;
  onUpdateNote: (content: string, time?: string) => void;
  theme: 'dark' | 'light';
  registerSectionRef: (id: string, element: HTMLElement | null) => void;
  getSectionClasses: (id: string, baseClasses: string) => string;
  activeSectionId: string | null;
  spiritualGoals: SpiritualGoal[];
  setSpiritualGoals: React.Dispatch<React.SetStateAction<SpiritualGoal[]>>;
  dailyGoalProgress: DailyGoalProgress[];
  setDailyGoalProgress: React.Dispatch<React.SetStateAction<DailyGoalProgress[]>>;
  addToast: (message: string, type?: ToastMessage['type']) => void;
  onGenerateStrategicSteps: (goalId: string, goalTitle: string) => Promise<void>;
  generatingStrategicSteps: boolean;
  onOpenAIAssistant: () => void;
  userPersona: UserPersona;
}

const renderMarkdown = (markdown: string) => {
  if (!markdown) return null;
  let html = markdown
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^\* (.*$)/gim, '<li class="ml-4 list-disc text-zinc-700 dark:text-zinc-300">$1</li>')
    .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
    .replace(/\n/g, '<br />');

  html = html.replace(/(<br \/>)?(<li class="ml-4 list-disc text-zinc-700 dark:text-zinc-300">.*?<\/li>)+/g, '<ul class="pl-4 mt-2 mb-3 space-y-1">$2</ul>');
  html = html.replace(/<h2/g, '<h2 class="mt-4 mb-2 text-xl font-bold text-[#C5A059]"');
  html = html.replace(/<h3/g, '<h3 class="mt-3 mb-1 text-lg font-semibold text-[#C5A059]"');

  return <div dangerouslySetInnerHTML={{ __html: html }} />;
};

// Helper function to get local date string YYYY-MM-DD
const getLocalDateString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const DailyDetail: React.FC<DailyDetailProps> = ({ 
  date, 
  prayers, 
  note, 
  noteReminderTime, 
  reflection, 
  dailyVersePrayer,
  dailyVerseApplication,
  onAddPrayer, 
  onUpdateNote, 
  theme,
  registerSectionRef,
  getSectionClasses,
  activeSectionId,
  spiritualGoals,
  setSpiritualGoals,
  dailyGoalProgress,
  setDailyGoalProgress,
  addToast,
  onGenerateStrategicSteps,
  generatingStrategicSteps,
  onOpenAIAssistant,
  userPersona,
}) => {
  const [newPrayer, setNewPrayer] = useState("");
  const [prayerTime, setPrayerTime] = useState("");
  const [localNote, setLocalNote] = useState(note);
  const [localNoteTime, setLocalNoteTime] = useState(noteReminderTime || "");
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [isReadingModeOpen, setIsReadingModeOpen] = useState(false);
  const [readingModeContent, setReadingModeContent] = useState<string | null>(null);
  const [readingModeTitle, setReadingModeTitle] = useState<string | null>(null);

  // Use local date string instead of UTC
  const todayIsoDate = getLocalDateString(date);

  useEffect(() => { 
    setLocalNote(note); 
    setLocalNoteTime(noteReminderTime || "");
  }, [note, noteReminderTime, date]);

  const handleAddGoal = useCallback(async () => {
    if (newGoalTitle.trim()) {
      const tempGoalId = Math.random().toString(36).substr(2, 9);
      const newGoal: SpiritualGoal = {
        id: tempGoalId,
        title: newGoalTitle.trim(),
        active: true,
        createdAt: todayIsoDate,
        strategicSteps: [],
      };
      setSpiritualGoals(prev => [...prev, newGoal]);
      setNewGoalTitle("");
      addToast("Nowy cel duchowy dodany! ✨ Generuję kroki strategiczne...", "success"); 
      await onGenerateStrategicSteps(tempGoalId, newGoal.title);
    }
  }, [newGoalTitle, setSpiritualGoals, todayIsoDate, addToast, onGenerateStrategicSteps]);

  const handleEndGoal = useCallback((goalId: string) => {
    setSpiritualGoals(prev => prev.map(goal => goal.id === goalId ? { ...goal, active: false } : goal));
    addToast("Cel duchowy zakończony! 🙏", "info"); 
  }, [setSpiritualGoals, addToast]);

  const handleToggleStrategicStepCompletion = useCallback((goalId: string, stepId: string, completed: boolean) => {
    setSpiritualGoals(prevGoals => prevGoals.map(goal => 
      goal.id === goalId 
        ? {
            ...goal,
            strategicSteps: goal.strategicSteps.map(step =>
              step.id === stepId ? { ...step, completed, completedAt: completed ? todayIsoDate : undefined } : step
            )
          }
        : goal
    ));
    addToast(completed ? "Krok ukończony! 🎉" : "Krok cofnięty.", completed ? "success" : "info"); 
  }, [setSpiritualGoals, todayIsoDate, addToast]);

  const getDailyProgressForGoal = useCallback((goalId: string): DailyGoalProgress => {
    const existingProgress = dailyGoalProgress.find(p => p.date === todayIsoDate && p.goalId === goalId);
    if (existingProgress) return existingProgress;
    return {
      date: todayIsoDate,
      goalId: goalId,
      prayer: { completed: false },
      reading: { completed: false },
      action: { completed: false },
    };
  }, [dailyGoalProgress, todayIsoDate]);

  const handleToggleGoalCompletion = useCallback((goalId: string, type: 'prayer' | 'reading' | 'action', completed: boolean) => {
    setDailyGoalProgress(prev => {
      const existingIndex = prev.findIndex(p => p.date === todayIsoDate && p.goalId === goalId);
      const currentProgress = getDailyProgressForGoal(goalId);
      const updatedProgress = {
        ...currentProgress,
        [type]: { ...currentProgress[type], completed },
      };
      if (existingIndex !== -1) {
        return prev.map((p, index) => index === existingIndex ? updatedProgress : p);
      } else {
        return [...prev, updatedProgress];
      }
    });
  }, [setDailyGoalProgress, todayIsoDate, getDailyProgressForGoal]);

  const handleUpdateGoalNote = useCallback((goalId: string, type: 'prayer' | 'reading' | 'action', noteContent: string) => {
    setDailyGoalProgress(prev => {
      const existingIndex = prev.findIndex(p => p.date === todayIsoDate && p.goalId === goalId);
      const currentProgress = getDailyProgressForGoal(goalId);
      const updatedProgress = {
        ...currentProgress,
        [type]: { ...currentProgress[type], note: noteContent },
      };
      if (existingIndex !== -1) {
        return prev.map((p, index) => index === existingIndex ? updatedProgress : p);
      } else {
        return [...prev, updatedProgress];
      }
    });
  }, [setDailyGoalProgress, todayIsoDate, getDailyProgressForGoal]);

  const openReadingMode = useCallback((title: string, content: string) => {
    setReadingModeTitle(title);
    setReadingModeContent(content);
    setIsReadingModeOpen(true);
  }, []);

  const closeReadingMode = useCallback(() => {
    setIsReadingModeOpen(false);
    setReadingModeTitle(null);
    setReadingModeContent(null);
  }, []);

  const activeGoals = spiritualGoals.filter(goal => goal.active);

  return (
    <div className="space-y-10 animate-fade-in pb-10">
      <div className="relative overflow-hidden p-8 rounded-[2.5rem] bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800 shadow-inner group">
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#C5A059]/10 rounded-full blur-3xl group-hover:bg-[#C5A059]/20 transition-all"></div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#C5A059] mb-2">Twój Dzień</p> 
        <p className="text-lg font-bold text-zinc-900 dark:text-white mb-1">{DAY_NAMES_PL[date.getDay()]}</p> 
        <p className="text-3xl font-black text-zinc-900 dark:text-white tracking-tighter">
          {date.getDate()} {MONTH_NAMES_GENITIVE_PL[date.getMonth()]}
        </p>
      </div>

      <div
        data-section-id="spiritual-goals-section"
        ref={(el) => registerSectionRef('spiritual-goals-section', el)}
        className={getSectionClasses('spiritual-goals-section', "bg-white dark:bg-black p-8 rounded-[2.5rem] border border-zinc-200 dark:border-white/5 shadow-2xl space-y-8")}
      >
        <h3 className="text-[11px] font-black uppercase tracking-widest text-[#C5A059] text-center">Strategiczne Cele Duchowe w Wymiarze Wieczności</h3> 
        
        <div className="bg-zinc-50 dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 space-y-3">
          <input
            type="text"
            value={newGoalTitle}
            onChange={(e) => setNewGoalTitle(e.target.value)}
            placeholder="Dodaj nowy cel strategiczny (np. Rozwój cierpliwości)..." 
            className="w-full bg-transparent border-none p-0 text-sm focus:ring-0 dark:text-white placeholder-zinc-500"
            disabled={generatingStrategicSteps}
          />
          <div className="flex justify-end pt-3 border-t border-zinc-200 dark:border-zinc-800">
            <button
              onClick={handleAddGoal}
              className="px-6 py-2 bg-[#C5A059] text-black font-black text-xs uppercase tracking-widest rounded-xl shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
              disabled={!newGoalTitle.trim() || generatingStrategicSteps}
            >
              {generatingStrategicSteps && (
                <svg className="animate-spin h-4 w-4 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              )}
              {generatingStrategicSteps ? "Generuję..." : "Dodaj Cel"} 
            </button>
          </div>
        </div>

        {activeGoals.length > 0 ? (
          <div className="space-y-6">
            {activeGoals.map(goal => {
              const progress = getDailyProgressForGoal(goal.id);
              const allStepsCompleted = goal.strategicSteps.every(step => step.completed);
              return (
                <div key={goal.id} className={`bg-zinc-50 dark:bg-zinc-900 rounded-2xl p-6 border transition-colors space-y-4 shadow-lg group ${allStepsCompleted ? 'border-emerald-500/30' : 'border-zinc-200 dark:border-zinc-800'}`}>
                  <div className="flex items-center justify-between">
                    <h4 className={`text-lg font-bold ${allStepsCompleted ? 'text-emerald-500' : 'dark:text-white'}`}>{goal.title}</h4>
                    <button onClick={() => handleEndGoal(goal.id)} className="text-[9px] font-black uppercase tracking-widest text-red-500 hover:text-red-700 transition-colors opacity-80 hover:opacity-100">Zakończ Cel</button>
                  </div>
                  <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Kroki na dziś (5-10-15)</h5> 
                    <div className="flex items-start gap-3">
                      <input type="checkbox" checked={progress.prayer.completed} onChange={(e) => handleToggleGoalCompletion(goal.id, 'prayer', e.target.checked)} className="mt-1 w-5 h-5 rounded border-zinc-300 dark:border-zinc-700 text-[#C5A059] focus:ring-[#C5A059] bg-zinc-100 dark:bg-zinc-800" />
                      <div className="flex-1">
                        <label className={`text-sm font-medium ${progress.prayer.completed ? 'line-through text-zinc-500 dark:text-zinc-600' : 'dark:text-white'}`}>5 minut modlitwy</label> 
                        <textarea placeholder="Refleksja z modlitwy..." value={progress.prayer.note || ''} onChange={(e) => handleUpdateGoalNote(goal.id, 'prayer', e.target.value)} className="w-full text-xs bg-transparent border-t border-zinc-200 dark:border-zinc-800 mt-2 pt-2 px-0 resize-none focus:ring-0 placeholder-zinc-500 dark:text-zinc-400" rows={1} />
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <input type="checkbox" checked={progress.reading.completed} onChange={(e) => handleToggleGoalCompletion(goal.id, 'reading', e.target.checked)} className="mt-1 w-5 h-5 rounded border-zinc-300 dark:border-zinc-700 text-[#C5A059] focus:ring-[#C5A059] bg-zinc-100 dark:bg-zinc-800" />
                      <div className="flex-1">
                        <label className={`text-sm font-medium ${progress.reading.completed ? 'line-through text-zinc-500 dark:text-zinc-600' : 'dark:text-white'}`}>10 minut czytania Słowa</label> 
                        <textarea placeholder="Czego Duch nauczył mnie dziś ze Słowa..." value={progress.reading.note || ''} onChange={(e) => handleUpdateGoalNote(goal.id, 'reading', e.target.value)} className="w-full text-xs bg-transparent border-t border-zinc-200 dark:border-zinc-800 mt-2 pt-2 px-0 resize-none focus:ring-0 placeholder-zinc-500 dark:text-zinc-400" rows={1} />
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <input type="checkbox" checked={progress.action.completed} onChange={(e) => handleToggleGoalCompletion(goal.id, 'action', e.target.checked)} className="mt-1 w-5 h-5 rounded border-zinc-300 dark:border-zinc-700 text-[#C5A059] focus:ring-[#C5A059] bg-zinc-100 dark:bg-zinc-800" />
                      <div className="flex-1">
                        <label className={`text-sm font-medium ${progress.action.completed ? 'line-through text-zinc-500 dark:text-zinc-600' : 'dark:text-white'}`}>15 minut działania</label> 
                        <textarea placeholder="Jak zastosowałem/łam Słowo w praktyce..." value={progress.action.note || ''} onChange={(e) => handleUpdateGoalNote(goal.id, 'action', e.target.value)} className="w-full text-xs bg-transparent border-t border-zinc-200 dark:border-zinc-800 mt-2 pt-2 px-0 resize-none focus:ring-0 placeholder-zinc-500 dark:text-zinc-400" rows={1} />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
                    <div className="flex justify-between items-center mb-4">
                      <h5 className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Kroki Strategiczne</h5> 
                      <button onClick={() => onGenerateStrategicSteps(goal.id, goal.title)} className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-[9px] font-black text-[#C5A059] uppercase tracking-widest hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors flex items-center gap-1.5" disabled={generatingStrategicSteps}>
                        {generatingStrategicSteps ? (
                          <svg className="animate-spin h-3 w-3 text-[#C5A059]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                        ) : (
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                        )}
                        Generuj Kroki
                      </button>
                    </div>

                    {goal.strategicSteps.length === 0 && !generatingStrategicSteps && (
                      <p className="text-sm text-zinc-500 italic">Brak strategicznych kroków. Kliknij "Generuj Kroki" powyżej.</p> 
                    )}
                    {generatingStrategicSteps && (
                       <div className="flex items-center justify-center p-4 text-zinc-500 italic">
                         <svg className="animate-spin h-5 w-5 mr-3 text-[#C5A059]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                           <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                           <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                         </svg>
                         Ładuję kroki strategiczne...
                       </div>
                    )}
                    
                    {goal.strategicSteps.map((step) => (
                      <div key={step.id} className={`bg-zinc-100 dark:bg-zinc-800 rounded-xl p-4 border transition-colors duration-300 ${step.completed ? 'border-emerald-500/20' : 'border-zinc-300 dark:border-zinc-700'}`}>
                        <div className="flex items-start gap-3 mb-2">
                          <input type="checkbox" checked={step.completed} onChange={(e) => handleToggleStrategicStepCompletion(goal.id, step.id, e.target.checked)} className="mt-1 w-5 h-5 rounded border-zinc-300 dark:border-zinc-700 text-[#C5A059] focus:ring-[#C5A059] bg-zinc-50 dark:bg-zinc-700" />
                          <div className="flex-1">
                            <h6 className={`text-sm font-bold ${step.completed ? 'line-through text-zinc-500' : 'dark:text-white'}`}>{step.title}</h6>
                            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">{step.description}</p>
                          </div>
                        </div>
                        <details className="mt-2 text-xs text-zinc-500 dark:text-zinc-400 cursor-pointer">
                          <summary className="hover:text-[#C5A059] transition-colors font-medium">Pokaż wskazówki</summary>
                          <div className="mt-2 pl-2 border-l-2 border-zinc-300 dark:border-zinc-700 space-y-2">
                            {renderMarkdown(step.guidance)}
                          </div>
                        </details>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-center text-zinc-500 dark:text-zinc-400 italic">Brak aktywnych celów strategicznych. Dodaj swój pierwszy cel powyżej!</p> 
        )}
      </div>

      <button onClick={onOpenAIAssistant} className="w-full py-4 bg-[#C5A059] text-black font-black text-xs uppercase tracking-widest rounded-xl shadow-md hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 mt-8">
        Asystent Uświęcenia i Misji CC
      </button>

      <div data-section-id="daily-detail-prayer" ref={(el) => registerSectionRef('daily-detail-prayer', el)} className={getSectionClasses('daily-detail-prayer', "bg-white dark:bg-black p-8 rounded-[2.5rem] border border-zinc-200 dark:border-white/5 shadow-2xl space-y-6 text-center")}>
        <h4 className="text-[11px] font-black text-[#C5A059] uppercase tracking-[0.3em]">Modlitwa z Słowa Dnia</h4> 
        <p className="text-xl font-serif dark:text-zinc-100 leading-relaxed max-w-2xl mx-auto italic">
          {dailyVersePrayer}
        </p>
      </div>

      <div data-section-id="daily-detail-application" ref={(el) => registerSectionRef('daily-detail-application', el)} className={getSectionClasses('daily-detail-application', "bg-zinc-50 dark:bg-zinc-900 rounded-[2.5rem] p-8 flex flex-col sm:flex-row items-center gap-6 border border-zinc-200 dark:border-zinc-800 shadow-xl")}>
        <div className="w-16 h-16 bg-[#C5A059] rounded-2xl flex items-center justify-center text-3xl shadow-lg flex-shrink-0">⚡</div>
        <div className="flex-1 text-center sm:text-left">
          <h5 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Zastosowanie na dziś</h5> 
          <p className="text-xl font-bold dark:text-white">{dailyVerseApplication}</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-[11px] font-black uppercase tracking-widest text-zinc-400">Moje Intencje</h3> 
          <span className="px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded text-[10px] font-bold text-zinc-500">{prayers.length}</span>
        </div>
        <div className="space-y-3">
          {prayers.map(p => (
            <div key={p.id} className="group flex items-center gap-4 p-4 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-2xl text-xs hover:border-[#C5A059]/40 transition-all shadow-sm">
              <div className="w-8 h-8 rounded-full bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center text-[#C5A059] shadow-inner group-hover:scale-110 transition-transform">🕊️</div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-zinc-700 dark:text-zinc-300 truncate">{p.content}</p>
                {p.reminderTime && <p className="text-[10px] text-zinc-400 font-bold flex items-center gap-1 mt-0.5"><span className="text-[#C5A059]">🔔</span> {p.reminderTime}</p>}
              </div>
            </div>
          ))}
          
          <form onSubmit={(e) => { e.preventDefault(); if (newPrayer.trim()) { onAddPrayer(newPrayer, prayerTime || undefined); setNewPrayer(""); setPrayerTime(""); } }} className="bg-zinc-50 dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 space-y-3">
            <input value={newPrayer} onChange={(e) => setNewPrayer(e.target.value)} placeholder="Wpisz prośbę..." className="w-full bg-transparent border-none p-0 text-xs focus:ring-0 dark:text-white" />
            <div className="flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800 pt-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-zinc-400 font-black uppercase tracking-widest">Alarm:</span> 
                <input type="time" value={prayerTime} onChange={(e) => setPrayerTime(e.target.value)} className="bg-zinc-100 dark:bg-zinc-800 border-none rounded-lg text-[10px] py-1 px-2 text-zinc-600 dark:text-zinc-300" />
              </div>
              <button type="submit" className="p-2 bg-[#C5A059] text-black rounded-xl hover:scale-105 transition-transform">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-[11px] font-black uppercase tracking-widest text-zinc-400 px-2">Osobiste Refleksje</h3> 
        <div className="relative bg-white dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm">
          <textarea value={localNote} onChange={(e) => setLocalNote(e.target.value)} onBlur={() => onUpdateNote(localNote, localNoteTime)} placeholder="Co Pan położył dziś na Twoim sercu?" className="w-full h-52 bg-transparent border-none p-6 text-sm italic resize-none focus:outline-none dark:text-zinc-300 font-serif leading-relaxed" />
          <div className="px-6 py-3 bg-zinc-50/50 dark:bg-black/20 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-[10px] text-zinc-400 font-black uppercase tracking-widest">Przypomnij o zapisie:</span> 
              <input type="time" value={localNoteTime} onChange={(e) => { setLocalNoteTime(e.target.value); onUpdateNote(localNote, e.target.value); }} className="bg-zinc-100 dark:bg-zinc-800 border-none rounded-lg text-[10px] py-1 px-2 text-zinc-600 dark:text-zinc-300" />
            </div>
          </div>
        </div>
      </div>

      <div data-section-id="daily-detail-reflection" ref={(el) => registerSectionRef('daily-detail-reflection', el)} className={getSectionClasses('daily-detail-reflection', "bg-gradient-to-br from-zinc-900 to-black dark:from-zinc-900 dark:to-black rounded-[2.5rem] border border-zinc-800 shadow-2xl relative overflow-hidden group p-8")}>
        <div className="absolute top-0 right-0 w-16 h-16 bg-[#C5A059]/5 rounded-full blur-2xl group-hover:bg-[#C5A059]/10 transition-all"></div>
        <div className="text-[10px] font-black uppercase tracking-[0.2em] text-[#C5A059] mb-5">Światło na dziś</div> 
        <p className="text-base italic text-zinc-300 leading-relaxed font-serif relative z-10">"{reflection}"</p>
      </div>

      {isReadingModeOpen && (
        <div className="fixed inset-0 z-[1001] bg-white flex flex-col p-8 sm:p-12 animate-fade-in-scale-up">
          <div className="flex justify-between items-center mb-6 flex-shrink-0">
            <h3 className="text-xl font-black text-black uppercase tracking-tight">{readingModeTitle}</h3>
            <button onClick={closeReadingMode} className="p-3 bg-zinc-100 rounded-full text-zinc-700 shadow-md hover:bg-zinc-200 transition-colors">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto text-lg text-zinc-700 leading-relaxed max-w-2xl mx-auto scrollbar-thin scrollbar-thumb-zinc-300 scrollbar-track-zinc-100">
            {renderMarkdown(readingModeContent || '')}
          </div>
        </div>
      )}
    </div>
  );
};
