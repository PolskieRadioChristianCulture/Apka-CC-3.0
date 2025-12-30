
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Calendar } from './components/Calendar';
import { Sidebar } from './components/Sidebar';
import { DailyDetail } from './components/DailyDetail';
import { Toast } from './components/Toast';
import { Onboarding } from './components/Onboarding';
import { AIAssistantModal } from './components/AIAssistantModal';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import { SettingsModal } from './components/SettingsModal';
import { AboutSection } from './components/AboutSection';
import { TranslationModal } from './components/TranslationModal';
import { SupportModal } from './components/SupportModal';
import { VerseSearchModal } from './components/VerseSearchModal';
import { ChapterReadingModal } from './components/ChapterReadingModal';
import { fetchDailySpiritualContent, generateStrategicStepsForGoal, generateVerseBackground, generateAISuggestions, fetchFullChapter } from './services/geminiService';
import { BibleVerse, Prayer, DailyNote, ToastMessage, MONTH_NAMES_GENITIVE_PL, WidgetConfig, SpiritualGoal, DailyGoalProgress, StrategicStep, AISuggestion, AISuggestionType, UserPersona, BIBLE_TRANSLATIONS, BibleTranslation, UserGender } from './types';

const DynamicBackground: React.FC = () => (
  <div className="bg-spiritual pointer-events-none">
    <div className="divine-rays"></div>
    <div className="radio-waves"></div>
    {[...Array(15)].map((_, i) => (
      <div 
        key={i} 
        className="grace-particle"
        style={{
          width: Math.random() * 5 + 2 + 'px',
          height: Math.random() * 5 + 2 + 'px',
          top: Math.random() * 100 + '%',
          left: Math.random() * 100 + '%',
          animationDelay: Math.random() * 10 + 's'
        }}
      />
    ))}
  </div>
);

const getLocalDateString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const declinePolishName = (name: string): string => {
  if (!name) return "";
  const n = name.trim();
  const lower = n.toLowerCase();
  if (lower.endsWith('ek')) return n.slice(0, -2) + 'ku';
  if (lower.endsWith('ał')) return n.slice(0, -1) + 'le';
  if (lower.endsWith('eł')) return n.slice(0, -2) + 'le';
  if (lower.endsWith('tr')) return n.slice(0, -1) + 'rze';
  if (lower.endsWith('ur')) return n + 'ze';
  if (lower.endsWith('r') && !lower.endsWith('er')) return n + 'ze';
  if (lower.endsWith('sz') || lower.endsWith('j')) return n + 'u';
  if (lower.endsWith('m') || lower.endsWith('n')) return n + 'ie';
  if (lower.endsWith('ia') || lower.endsWith('sia') || lower.endsWith('cia') || lower.endsWith('nia') || lower.endsWith('la') || lower.endsWith('ka')) return n.slice(0, -1) + 'u'; 
  if (lower.endsWith('a')) return n.slice(0, -1) + 'o'; 
  return n; 
};

const MAIN_SECTION_IDS = [
  'verse-card',
  'word-card',
  'appeal-card',
  'cleansing-card',
  'prayer-card',
  'action-card',
  'calendar-card'
];

const App: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => (localStorage.getItem('theme') as 'dark' | 'light') || 'dark');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [dailyVerse, setDailyVerse] = useState<BibleVerse | null>(null);
  const [loadingVerse, setLoadingVerse] = useState(false);
  const [prayers, setPrayers] = useState<Prayer[]>(() => JSON.parse(localStorage.getItem('prayers') || '[]'));
  const [notes, setNotes] = useState<DailyNote[]>(() => JSON.parse(localStorage.getItem('notes') || '[]'));
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [spiritualGoals, setSpiritualGoals] = useState<SpiritualGoal[]>(() => JSON.parse(localStorage.getItem('spiritual_goals_2026') || '[]'));
  const [dailyGoalProgress, setDailyGoalProgress] = useState<DailyGoalProgress[]>(() => JSON.parse(localStorage.getItem('daily_goal_progress_2026') || '[]'));
  const [generatingStrategicSteps, setGeneratingStrategicSteps] = useState(false); 
  const [widgetConfig, setWidgetConfig] = useState<WidgetConfig>(() => {
    const saved = localStorage.getItem('widget_config_2026');
    return saved ? JSON.parse(saved) : { showWeather: true, showSpiritualQuote: true, showCommentary: true, showSocialBar: true, showCallToAction: true };
  });
  const [leftPanelOpen, setLeftPanelOpen] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [isRadioPlaying, setIsRadioPlaying] = useState(false);
  const [activeNavItem, setActiveNavItem] = useState<'home' | 'calendar' | 'bible'>('home');
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => localStorage.getItem('onboarding_completed_2026') !== 'true');
  const [eqMode, setEqMode] = useState<'Auto' | 'Vocal' | 'Worship' | 'Gospel'>('Auto');
  const [generatedVerseImage, setGeneratedVerseImage] = useState<string | null>(null);
  const [loadingImageGeneration, setLoadingImageGeneration] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[]>([]);
  const [loadingAISuggestions, setLoadingAISuggestions] = useState(false);
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);
  const [voiceAssistantInitialContext, setVoiceAssistantInitialContext] = useState<string | undefined>(undefined);
  const [assistantTriggerMode, setAssistantTriggerMode] = useState<'speaker' | 'microphone'>('microphone');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showBottomActions, setShowBottomActions] = useState(false); // Changed name and logic
  const [isChapterModalOpen, setIsChapterModalOpen] = useState(false);
  const [chapterContent, setChapterContent] = useState<string | null>(null);
  const [chapterTitle, setChapterTitle] = useState<string | null>(null);
  const [loadingChapter, setLoadingChapter] = useState(false);
  const [userPersona, setUserPersona] = useState<UserPersona>(() => {
    const savedPersona = localStorage.getItem('user_persona_2026');
    return savedPersona ? JSON.parse(savedPersona) : { name: '', gender: null };
  });
  const [selectedTranslation, setSelectedTranslation] = useState<BibleTranslation>(() => {
    const saved = localStorage.getItem('selected_translation_2026');
    return saved ? JSON.parse(saved) : BIBLE_TRANSLATIONS[1]; 
  });
  const [isTranslationModalOpen, setIsTranslationModalOpen] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const touchStartX = useRef<number>(0);
  const touchStartY = useRef<number>(0);
  const mainRef = useRef<HTMLElement>(null);
  const leftSidebarRef = useRef<HTMLDivElement>(null);
  const rightSidebarRef = useRef<HTMLDivElement>(null);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(MAIN_SECTION_IDS[0]);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => { localStorage.setItem('widget_config_2026', JSON.stringify(widgetConfig)); }, [widgetConfig]);
  useEffect(() => { localStorage.setItem('prayers', JSON.stringify(prayers)); }, [prayers]);
  useEffect(() => { localStorage.setItem('notes', JSON.stringify(notes)); }, [notes]);
  useEffect(() => { localStorage.setItem('spiritual_goals_2026', JSON.stringify(spiritualGoals)); }, [spiritualGoals]);
  useEffect(() => { localStorage.setItem('daily_goal_progress_2026', JSON.stringify(dailyGoalProgress)); }, [dailyGoalProgress]);
  useEffect(() => { localStorage.setItem('user_persona_2026', JSON.stringify(userPersona)); }, [userPersona]);
  useEffect(() => { localStorage.setItem('selected_translation_2026', JSON.stringify(selectedTranslation)); }, [selectedTranslation]);

  const handleScroll = useCallback((e: React.UIEvent<HTMLElement>) => {
    const target = e.currentTarget;
    const scrollTop = target.scrollTop;
    
    // Check if we are at the "very end" (e.g., last 150px of the scrollable area)
    const isAtEnd = target.scrollHeight - scrollTop - target.clientHeight < 150;
    setShowBottomActions(isAtEnd);

    if (target !== mainRef.current) return;
    const centerTarget = window.innerHeight / 2;
    let newActiveId = null;
    let minDistance = Infinity;
    MAIN_SECTION_IDS.forEach(id => {
      const el = sectionRefs.current[id];
      if (el) {
        const rect = el.getBoundingClientRect();
        const elCenter = rect.top + rect.height / 2;
        const dist = Math.abs(centerTarget - elCenter);
        if (dist < minDistance) { minDistance = dist; newActiveId = id; }
      }
    });
    if (scrollTop < 100) newActiveId = MAIN_SECTION_IDS[0];
    if (newActiveId && newActiveId !== activeSectionId) setActiveSectionId(newActiveId);
  }, [activeSectionId]);

  const handleScrollToTop = useCallback(() => {
    if (rightPanelOpen && rightSidebarRef.current) rightSidebarRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    else if (leftPanelOpen && leftSidebarRef.current) leftSidebarRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    else if (mainRef.current) mainRef.current.scrollTo({ top: 0, behavior: 'smooth' });
  }, [rightPanelOpen, leftPanelOpen]);

  const addToast = useCallback((message: string, type: ToastMessage['type'] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id: string) => setToasts(prev => prev.filter(t => t.id !== id)), []);

  const handleGenerateVerseImage = useCallback(async (verse: BibleVerse) => {
    if (!verse?.text || !verse?.reflection) return;
    setLoadingImageGeneration(true);
    setGeneratedVerseImage(null); 
    try {
      const imageData = await generateVerseBackground(verse.text, verse.reflection);
      if (imageData) setGeneratedVerseImage(`data:image/png;base64,${imageData}`);
    } catch (error) { console.error(error); } finally { setLoadingImageGeneration(false); }
  }, []);

  const loadDailyVerse = useCallback(async (date: Date, translationName: string) => {
    setLoadingVerse(true);
    const dateString = getLocalDateString(date);
    const content = await fetchDailySpiritualContent(dateString, translationName);
    setDailyVerse(content);
    setLoadingVerse(false);
    if (content) handleGenerateVerseImage(content);
  }, [handleGenerateVerseImage]);

  useEffect(() => { loadDailyVerse(selectedDate, selectedTranslation.name); setGeneratedVerseImage(null); }, [selectedDate, selectedTranslation.name, loadDailyVerse]);

  const toggleRadio = useCallback(() => {
    if (audioRef.current) {
      if (isRadioPlaying) { audioRef.current.pause(); setIsRadioPlaying(false); }
      else {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) playPromise.then(() => setIsRadioPlaying(true)).catch((e) => { addToast("Błąd strumienia.", "info"); setIsRadioPlaying(false); });
      }
    }
  }, [isRadioPlaying, addToast]);

  const handleShareRadio = useCallback(() => {
    const shareLink = "https://polskieradio.cc";
    const shareText = `Słucham Polskiego Radia Christian Culture. Słuchaj i idź: ${shareLink}`;
    if (navigator.share) navigator.share({ title: 'Christian Culture 2026', text: shareText, url: shareLink }).catch(console.error);
    else { navigator.clipboard.writeText(shareText); addToast(`Skopiowano link do radia!`, "success"); }
  }, [addToast]);

  const navigateDay = useCallback((offset: number) => {
    setSelectedDate(prevDate => { const newDate = new Date(prevDate); newDate.setDate(prevDate.getDate() + offset); return newDate; });
  }, []);

  const handleCalendarNavigate = useCallback(() => setRightPanelOpen(true), []);
  const handleOnboardingComplete = useCallback(() => { setShowOnboarding(false); localStorage.setItem('onboarding_completed_2026', 'true'); }, []);
  const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; touchStartY.current = e.touches[0].clientY; };
  const handleTouchEnd = (e: React.TouchEvent) => {
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    const absDiffX = Math.abs(diffX);
    const absDiffY = Math.abs(touchStartY.current - e.changedTouches[0].clientY);
    if (absDiffX > absDiffY && absDiffX > 50) { 
      if (leftPanelOpen) { if (diffX > 0) setLeftPanelOpen(false); }
      else if (rightPanelOpen) { if (diffX < 0) setRightPanelOpen(false); }
      else { if (diffX < 0) { if (touchStartX.current < 80) { setLeftPanelOpen(true); setEqMode('Auto'); } else navigateDay(-1); } else { if (touchStartX.current > window.innerWidth - 80) setRightPanelOpen(true); else navigateDay(1); } }
    }
  };

  const getSectionClasses = (id: string, baseClasses: string) => {
    if (!MAIN_SECTION_IDS.includes(id)) return baseClasses;
    return `${baseClasses} dynamic-section ${activeSectionId === id ? 'active-section' : ''}`;
  };

  const onGenerateStrategicSteps = useCallback(async (goalId: string, goalTitle: string) => {
    setGeneratingStrategicSteps(true);
    try {
      const steps: StrategicStep[] = await generateStrategicStepsForGoal(goalTitle, userPersona.name, userPersona.gender);
      setSpiritualGoals(prevGoals => prevGoals.map(goal => goal.id === goalId ? { ...goal, strategicSteps: steps } : goal));
    } catch (error) { console.error(error); } finally { setGeneratingStrategicSteps(false); }
  }, [userPersona]);

  const handleShareImage = useCallback(async () => {
    if (!generatedVerseImage) return;
    try {
      const blob = new Blob([new Uint8Array(atob(generatedVerseImage.split(',')[1]).split("").map(c => c.charCodeAt(0)))], { type: 'image/png' });
      if (navigator.share) await navigator.share({ files: [new File([blob], 'CC_Verse.png', { type: 'image/png' })], title: 'Christian Culture 2026' });
      else addToast("Udostępnianie niedostępne.", "info");
    } catch (error) { console.error(error); }
  }, [generatedVerseImage, addToast]);

  const handleSaveImage = useCallback(() => {
    if (!generatedVerseImage) return;
    const link = document.createElement('a');
    link.href = generatedVerseImage;
    link.download = `Werset_${getLocalDateString(selectedDate)}.png`;
    link.click();
    addToast("Grafika zapisana! 📥", "success");
  }, [generatedVerseImage, selectedDate, addToast]);

  const handleCopyVerse = () => { if (dailyVerse) { navigator.clipboard.writeText(`"${dailyVerse.text}" (${dailyVerse.reference})`); addToast("Werset skopiowany! 📋", "success"); } };
  const handleReadChapter = useCallback(async () => {
    if (!dailyVerse?.reference) return;
    setIsChapterModalOpen(true); setLoadingChapter(true);
    try { const result = await fetchFullChapter(dailyVerse.reference, selectedTranslation.name); setChapterTitle(result.title); setChapterContent(result.content); }
    catch (error) { console.error(error); } finally { setLoadingChapter(false); }
  }, [dailyVerse, selectedTranslation.name]);

  const handleSelectRandomTranslation = useCallback(() => {
    const randomIndex = Math.floor(Math.random() * BIBLE_TRANSLATIONS.length);
    setSelectedTranslation(BIBLE_TRANSLATIONS[randomIndex]);
    addToast(`Zmieniono przekład na: ${BIBLE_TRANSLATIONS[randomIndex].name}`, "info");
  }, [addToast]);

  const handleGenerateAISuggestions = useCallback(async (type: AISuggestionType, dailyVerseContext: BibleVerse | null, userName: string, userGender: UserGender) => {
    setLoadingAISuggestions(true);
    try { const suggestions = await generateAISuggestions(type, dailyVerseContext, userName, userGender); setAiSuggestions(suggestions); }
    catch (error) { addToast("Błąd generowania sugestii.", "info"); } finally { setLoadingAISuggestions(false); }
  }, [addToast]);

  const handleRandomVerse = useCallback(async () => {
    setLoadingVerse(true);
    try {
      const content = await fetchDailySpiritualContent(getLocalDateString(selectedDate), selectedTranslation.name, true);
      setDailyVerse(content);
      if (content) handleGenerateVerseImage(content);
      addToast("Wylosowano nowy werset! ✨", "success");
    } catch (error) { addToast("Błąd losowania.", "info"); } finally { setLoadingVerse(false); }
  }, [selectedDate, selectedTranslation.name, handleGenerateVerseImage, addToast]);

  const openAssistantWithContext = (title: string, content: string) => {
    const nameStr = userPersona.name ? declinePolishName(userPersona.name) : "przyjacielu";
    setAssistantTriggerMode('speaker');
    setVoiceAssistantInitialContext(`Witaj ${nameStr}, tu Twój asystent Christian Culture. Chciałbym przeczytać i skomentować dla Ciebie sekcję "${title}": "${content}". Porozmawiajmy o tym, co Pan kładzie Ci na sercu. Pamiętaj, że jeśli potrzebujesz wsparcia modlitewnego lub chcesz po prostu porozmawiać, nasza infolinia "Nadzieja Christian Culture" jest dostępna pod numerem: 730 958 583.`);
    setShowVoiceAssistant(true);
  };

  const openAssistantMicMode = () => {
    const nameStr = userPersona.name ? declinePolishName(userPersona.name) : "przyjacielu";
    const versePart = dailyVerse ? `Oto werset na dziś: "${dailyVerse.text}" (${dailyVerse.reference}).` : "Witaj w nowym dniu z Panem.";
    setAssistantTriggerMode('microphone');
    setVoiceAssistantInitialContext(`Witaj ${nameStr}! ${versePart} Chciałbyś porozmawiać o tym Słowie, przejść do wspólnej modlitwy, czy może potrzebujesz rozmowy z bratem lub siostrą w Chrystusie?`);
    setShowVoiceAssistant(true);
  };

  const SectionSpeakerBtn: React.FC<{ title: string, content: string, className?: string, headerVariant?: boolean }> = ({ title, content, className = "", headerVariant = false }) => (
    <button 
      onClick={(e) => { e.stopPropagation(); openAssistantWithContext(title, content); }}
      className={headerVariant 
        ? `w-10 h-10 bg-zinc-100 dark:bg-zinc-800/80 rounded-full text-zinc-500 hover:text-[#C5A059] flex items-center justify-center transition-all border border-zinc-200 dark:border-zinc-700 ${className}`
        : `w-10 h-10 bg-zinc-100 dark:bg-zinc-800 rounded-full text-zinc-500 hover:text-[#C5A059] flex items-center justify-center transition-all border border-zinc-200 dark:border-zinc-800 ${className}`
      }
      title="Czytaj i rozmawiaj z asystentem Christian Culture"
    >
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
      </svg>
    </button>
  );

  return (
    <div className={`${theme} h-screen flex flex-col overflow-hidden transition-colors duration-500 relative bg-zinc-50 dark:bg-black select-none`} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      <DynamicBackground />
      <Toast toasts={toasts} onRemove={removeToast} />
      <audio ref={audioRef} src="https://stream.zeno.fm/vz96pvl3pnktv" preload="auto" crossOrigin="anonymous" />
      {showOnboarding && <Onboarding onComplete={handleOnboardingComplete} />}
      <header className="h-16 flex-shrink-0 bg-white/40 dark:bg-black/40 backdrop-blur-3xl border-b border-zinc-200 dark:border-white/5 flex items-center justify-between px-6 z-[100] relative overflow-hidden">
        <div className="flex items-center h-full gap-3">
          <button onClick={() => { setLeftPanelOpen(true); setEqMode('Auto'); }} className="p-2 hover:scale-110 active:scale-90 transition-transform text-[#C5A059]"><svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg></button>
          <div className="w-8 h-8 bg-[#C5A059] rounded-lg flex items-center justify-center font-black text-black text-[10px] shadow-lg shadow-[#C5A059]/20 flex-shrink-0">CC</div>
        </div>
        <div className="absolute left-1/2 -translate-x-1/2 pointer-events-none text-center">
          <h1 className="text-lg font-black text-zinc-900 dark:text-white uppercase tracking-tighter whitespace-nowrap">Christian <span className="text-[#C5A059]">Culture</span></h1>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setRightPanelOpen(true)} className="p-2.5 bg-zinc-100 dark:bg-zinc-900/60 rounded-full border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-[#C5A059] transition-all"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></button>
        </div>
      </header>
      <main ref={mainRef} onScroll={handleScroll} className="flex-1 overflow-y-auto p-4 sm:p-8 relative z-10 scroll-smooth">
        {userPersona.name && (
          <div className="text-center mb-8 px-4 py-3 bg-white/10 dark:bg-zinc-900/40 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-md max-w-xs mx-auto"><p className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-tighter">Witaj <span className="text-[#C5A059]">{declinePolishName(userPersona.name)}</span></p></div>
        )}
        <div className="max-w-4xl mx-auto space-y-12 pb-32">
          {widgetConfig.showSpiritualQuote && (
            <section data-section-id="verse-card" ref={(el) => { if(el) sectionRefs.current['verse-card'] = el; }} className={getSectionClasses('verse-card', "bg-white/5 dark:bg-zinc-900/60 backdrop-blur-2xl rounded-[3rem] p-10 sm:p-16 border border-zinc-200 dark:border-white/10 shadow-3xl relative overflow-hidden group")}>
              {generatedVerseImage && <div className="absolute inset-0 bg-cover bg-center opacity-30 transition-opacity duration-500 group-hover:opacity-40" style={{ backgroundImage: `url(${generatedVerseImage})` }}></div>}
              <div className="space-y-8 relative z-10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <span className="px-4 py-1.5 bg-[#C5A059] text-black text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg w-max">🌟 BYĆ JAK JEZUS — {selectedDate.getDate()} {MONTH_NAMES_GENITIVE_PL[selectedDate.getMonth()]}</span>
                    <div className="flex flex-wrap gap-2">
                      <SectionSpeakerBtn 
                        title="Werset Dnia" 
                        content={`${dailyVerse?.text} (${dailyVerse?.reference}). Refleksja: ${dailyVerse?.reflection}`} 
                        headerVariant={true}
                      />
                      <button onClick={handleSelectRandomTranslation} title="Losuj przekład" className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800/80 rounded-full text-zinc-500 hover:text-[#C5A059] flex items-center justify-center border border-zinc-200 dark:border-zinc-700 transition-all active:scale-95"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 14a4 4 0 100-8 4 4 0 000 8zM12 8a1 1 0 100 2 1 1 0 000-2z" /></svg></button>
                      <button onClick={() => setIsTranslationModalOpen(true)} title="Zmień wersję" className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800/80 rounded-full text-zinc-500 hover:text-[#C5A059] flex items-center justify-center border border-zinc-200 dark:border-zinc-700 transition-all active:scale-95"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg></button>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {loadingVerse ? (
                      <div className="animate-pulse space-y-4"><div className="h-10 bg-zinc-800/20 rounded w-full"></div><div className="h-6 bg-zinc-800/20 rounded w-1/2 mx-auto"></div></div>
                    ) : (
                      <>
                        <h3 className="text-[#C5A059] text-lg font-black uppercase tracking-widest text-center">{dailyVerse?.reflection}</h3>
                        <h2 className="text-3xl sm:text-5xl font-serif italic text-zinc-900 dark:text-white leading-tight text-center">"{dailyVerse?.text}"</h2>
                        <p className="text-lg font-black text-zinc-400 dark:text-zinc-600 flex items-center justify-center gap-2">({dailyVerse?.reference})</p>
                        <div className="flex flex-wrap gap-1.5 justify-center mt-6"> 
                          {generatedVerseImage && (
                            <>
                              <button onClick={handleShareImage} title="Udostępnij" className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800 rounded-full text-zinc-500 hover:text-[#C5A059] flex items-center justify-center shadow-sm transition-all active:scale-95"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg></button>
                              <button onClick={handleSaveImage} title="Zapisz" className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800 rounded-full text-zinc-500 hover:text-[#C5A059] flex items-center justify-center shadow-sm transition-all active:scale-95"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg></button>
                            </>
                          )}
                          <button onClick={handleCopyVerse} title="Kopiuj" className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800 rounded-full text-zinc-500 hover:text-[#C5A059] border border-zinc-200 dark:border-zinc-800 flex items-center justify-center transition-all active:scale-95"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg></button>
                          <button onClick={handleReadChapter} title="Czytaj rozdział" className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800 rounded-full text-zinc-500 hover:text-[#C5A059] border border-zinc-200 dark:border-zinc-800 flex items-center justify-center transition-all active:scale-95"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg></button>
                          <button onClick={handleRandomVerse} title="Inny werset" className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800 rounded-full text-zinc-500 hover:text-[#C5A059] border border-zinc-200 dark:border-zinc-800 flex items-center justify-center transition-all active:scale-95"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg></button>
                          <button onClick={() => setShowSearchModal(true)} title="Szukaj" className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800 rounded-full text-zinc-500 hover:text-[#C5A059] border border-zinc-200 dark:border-zinc-700 flex items-center justify-center transition-all active:scale-95"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg></button>
                        </div>
                      </>
                    )}
                  </div>
              </div>
            </section>
          )}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div data-section-id="word-card" ref={(el) => { if(el) sectionRefs.current['word-card'] = el; }} className={getSectionClasses('word-card', "bg-white/40 dark:bg-zinc-900/50 backdrop-blur-2xl p-10 rounded-[2.5rem] border border-zinc-200 dark:border-white/10 space-y-4 shadow-xl relative group")}>
              <h4 className="text-[10px] font-black text-[#C5A059] uppercase tracking-widest">Słowo do serca</h4>
              <SectionSpeakerBtn title="Słowo do serca" content={dailyVerse?.commentary || ''} />
              <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed italic text-lg">{dailyVerse?.commentary}</p>
            </div>
            <div className="space-y-8">
              <div data-section-id="appeal-card" ref={(el) => { if(el) sectionRefs.current['appeal-card'] = el; }} className={getSectionClasses('appeal-card', "bg-zinc-100/50 dark:bg-zinc-800/70 backdrop-blur-2xl p-10 rounded-[2.5rem] border border-zinc-200 dark:border-white/15 flex flex-col justify-center shadow-xl relative group")}>
                <h4 className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-2">📢 Apel do serca</h4>
                <SectionSpeakerBtn title="Apel do serca" content={dailyVerse?.callToAction || ''} className="mb-4" />
                <p className="text-zinc-800 dark:text-zinc-300 italic text-xl leading-relaxed font-black">{dailyVerse?.callToAction}</p>
              </div>
              <div data-section-id="cleansing-card" ref={(el) => { if(el) sectionRefs.current['cleansing-card'] = el; }} className={getSectionClasses('cleansing-card', "bg-[#C5A059]/10 dark:bg-zinc-800/70 backdrop-blur-2xl p-10 rounded-[2.5rem] border border-[#C5A059]/20 flex flex-col justify-center shadow-xl relative group")}>
                <h4 className="text-[10px] font-black text-[#C5A059] uppercase tracking-widest mb-2">💎 Czas oczyszczenia</h4>
                <SectionSpeakerBtn title="Czas oczyszczenia" content={dailyVerse?.blessing || ''} className="mb-4" />
                <p className="text-zinc-800 dark:text-zinc-300 italic text-lg leading-relaxed">{dailyVerse?.blessing}</p>
              </div>
            </div>
          </section>
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div data-section-id="prayer-card" ref={(el) => { if(el) sectionRefs.current['prayer-card'] = el; }} className={getSectionClasses('prayer-card', "bg-zinc-900 text-white p-10 rounded-[2.5rem] border border-zinc-800 shadow-2xl relative overflow-hidden flex flex-col justify-center min-h-[250px] group")}>
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-3xl"></div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500 mb-2">Modlitwa Dnia</h3>
                <SectionSpeakerBtn title="Modlitwa Dnia" content={dailyVerse?.prayer || ''} className="mb-4" />
                <p className="text-xl font-serif italic text-zinc-200 leading-relaxed">"{dailyVerse?.prayer}"</p>
            </div>
            <div data-section-id="action-card" ref={(el) => { if(el) sectionRefs.current['action-card'] = el; }} className={getSectionClasses('action-card', "bg-[#C5A059] text-black p-10 rounded-[2.5rem] shadow-2xl flex flex-col justify-center min-h-[250px] relative overflow-hidden group")}>
                 <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700"></div>
                 <div className="relative z-10">
                   <div className="flex items-center gap-3 mb-2">
                     <span className="w-8 h-8 bg-black/10 rounded-full flex items-center justify-center text-lg">⚡</span>
                     <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-black/60">Zadanie na Dziś</h3>
                   </div>
                   <SectionSpeakerBtn title="Zadanie na Dziś" content={dailyVerse?.application || ''} className="mb-4" />
                   <p className="text-xl font-black leading-tight tracking-tight">{dailyVerse?.application}</p>
                 </div>
            </div>
          </section>
          <div data-section-id="calendar-card" ref={(el) => { if(el) sectionRefs.current['calendar-card'] = el; }} className={getSectionClasses('calendar-card', "mt-12 bg-white/50 dark:bg-zinc-900/30 backdrop-blur-xl p-8 rounded-[3rem] border border-zinc-200 dark:border-white/5 shadow-xl")}><Calendar selectedDate={selectedDate} onDateSelect={setSelectedDate} onDateDoubleClick={() => setRightPanelOpen(true)} notes={notes} prayers={prayers} theme={theme} /></div>
          <button onClick={() => setShowSupportModal(true)} className="w-full py-5 bg-gradient-to-r from-[#C5A059] to-[#A68043] text-black font-black text-xs uppercase tracking-widest rounded-3xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3 mt-12">Wesprzyj Misję Christian Culture</button>
          <AboutSection /><footer className="py-4 text-center text-zinc-500 dark:text-zinc-600 text-xs">Created by NAZIR 2025</footer>
        </div>
      </main>

      {/* Floating Action Buttons: now appearing only at the very end of scroll */}
      <div className={`fixed bottom-8 right-6 lg:bottom-10 lg:right-10 z-[99] pointer-events-auto flex flex-row items-end gap-3 transition-all duration-700 ease-in-out transform ${showBottomActions ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'}`}>
        <button onClick={handleScrollToTop} className="w-12 h-12 rounded-full bg-[#C5A059] text-black shadow-2xl flex items-center justify-center hover:scale-110 active:scale-90 transition-all duration-300"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg></button>
        <button onClick={openAssistantMicMode} className="w-12 h-12 rounded-full bg-[#C5A059] text-black shadow-2xl flex items-center justify-center hover:scale-110 active:scale-90 transition-all duration-300 animate-floating-button-pulse"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v3a3 3 0 01-3 3z" /></svg></button>
      </div>

      <div className={`fixed inset-0 z-[1000] transition-opacity duration-500 ${leftPanelOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}><div className="absolute inset-0 bg-black/85 backdrop-blur-xl" onClick={() => setLeftPanelOpen(false)} /><aside className={`absolute top-0 left-0 h-full w-full sm:max-w-md bg-white dark:bg-black shadow-2xl transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${leftPanelOpen ? 'translate-x-0' : '-translate-x-full'}`}><Sidebar scrollRef={leftSidebarRef} onScroll={handleScroll} prayers={prayers} onToggle={() => {}} onDelete={() => {}} currentDate={selectedDate} theme={theme} onThemeToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')} isRadioPlaying={isRadioPlaying} onToggleRadio={toggleRadio} onClose={() => setLeftPanelOpen(false)} onShareRadio={handleShareRadio} addToast={addToast} activeNavItem={activeNavItem} setActiveNavItem={setActiveNavItem} onCalendarNavigate={handleCalendarNavigate} eqMode={eqMode} setEqMode={setEqMode} /></aside></div>
      <div className={`fixed inset-0 z-[1000] transition-opacity duration-500 ${rightPanelOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}><div className="absolute inset-0 bg-black/85 backdrop-blur-xl" onClick={() => setRightPanelOpen(false)} /><aside className={`absolute top-0 right-0 h-full w-full sm:max-w-md bg-white dark:bg-zinc-950 shadow-2xl transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${rightPanelOpen ? 'translate-x-0' : '-translate-x-full'}`}><div className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-12 bg-zinc-200 dark:bg-zinc-800 rounded-full"></div><div ref={rightSidebarRef} onScroll={handleScroll} className="h-full overflow-y-auto p-10 flex flex-col"><div className="flex justify-between items-center mb-10"><div><h2 className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">Planer Duchowy</h2>{userPersona.name && (<p className="text-lg font-black text-zinc-900 dark:text-white uppercase tracking-tighter mt-1">Witaj <span className="text-[#C5A059]">{declinePolishName(userPersona.name)}</span></p>)}</div><div className="flex items-center gap-2"><button onClick={() => { setShowOnboarding(true); setRightPanelOpen(false); }} className="p-3 bg-zinc-100 dark:bg-zinc-900 rounded-full text-zinc-500 shadow-lg hover:text-[#C5A059] active:scale-90 transition-all" title="Co nowego w 3.0"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-7.714 2.143L11 21l-2.286-6.857L1 12l7.714-2.143L11 3z" /></svg></button><button onClick={() => setShowSettingsModal(true)} className="p-3 bg-zinc-100 dark:bg-zinc-900 rounded-full text-zinc-500 shadow-lg hover:text-[#C5A059] active:scale-90 transition-all" title="Ustawienia"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg></button><button onClick={() => setRightPanelOpen(false)} className="p-3 bg-zinc-100 dark:bg-zinc-900 rounded-full text-zinc-500 shadow-lg active:scale-90 transition-transform"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg></button></div></div><DailyDetail date={selectedDate} prayers={prayers.filter(p => p.date === getLocalDateString(selectedDate))} note={notes.find(n => n.date === getLocalDateString(selectedDate))?.content || ""} reflection={dailyVerse?.reflection || ""} dailyVersePrayer={dailyVerse?.prayer || ""} dailyVerseApplication={dailyVerse?.application || ""} onAddPrayer={(content, time) => { const dateString = getLocalDateString(selectedDate); const newP: Prayer = { id: Math.random().toString(), content, completed: false, date: dateString, reminderTime: time }; setPrayers(prev => [...prev.filter(p => p.date !== dateString), newP]); addToast("Intencja zapisana. 🙏", "success"); }} onUpdateNote={(content) => { const dStr = getLocalDateString(selectedDate); setNotes(prev => [...prev.filter(n => n.date !== dStr), { date: dStr, content }]); }} theme={theme} registerSectionRef={() => {}} getSectionClasses={(id, base) => base} activeSectionId={null} spiritualGoals={spiritualGoals} setSpiritualGoals={setSpiritualGoals} dailyGoalProgress={dailyGoalProgress} setDailyGoalProgress={setDailyGoalProgress} addToast={addToast} onGenerateStrategicSteps={onGenerateStrategicSteps} generatingStrategicSteps={generatingStrategicSteps} onOpenAIAssistant={() => { setShowAIAssistant(true); setAiSuggestions([]); }} userPersona={userPersona} /><AboutSection /><footer className="mt-8 py-4 text-center text-zinc-500 dark:text-zinc-600 text-xs flex-shrink-0">Created by NAZIR 2025</footer></div></aside></div>
      {isImageModalOpen && generatedVerseImage && (<div className="fixed inset-0 z-[1001] bg-black/90 backdrop-blur-lg flex items-center justify-center p-4 sm:p-12 animate-fade-in-scale-up" onClick={() => setIsImageModalOpen(false)}><button onClick={() => setIsImageModalOpen(false)} className="absolute top-6 right-6 p-3 bg-zinc-800 rounded-full text-white shadow-lg hover:bg-zinc-700 transition-colors"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg></button><div className="relative w-full max-w-4xl h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}><img src={generatedVerseImage} alt="Werset" className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl border border-zinc-700" /></div></div>)}
      <ChapterReadingModal isOpen={isChapterModalOpen} onClose={() => setIsChapterModalOpen(false)} title={chapterTitle} content={chapterContent} loading={loadingChapter} translationName={selectedTranslation.name} />
      <TranslationModal isOpen={isTranslationModalOpen} onClose={() => setIsTranslationModalOpen(false)} selectedId={selectedTranslation.id} onSelect={(t) => { setSelectedTranslation(t); setIsTranslationModalOpen(false); }} onSelectRandom={handleSelectRandomTranslation} />
      <SupportModal isOpen={showSupportModal} onClose={() => setShowSupportModal(false)} addToast={addToast} onReturnToTop={handleScrollToTop} />
      <AIAssistantModal isOpen={showAIAssistant} onClose={() => setShowAIAssistant(false)} onGenerate={handleGenerateAISuggestions} suggestions={aiSuggestions} loading={loadingAISuggestions} dailyVerseContext={dailyVerse} userName={userPersona.name} userGender={userPersona.gender} />
      <VoiceAssistantModal isOpen={showVoiceAssistant} onClose={() => setShowVoiceAssistant(false)} addToast={addToast} dailyVerseContext={dailyVerse} userName={userPersona.name} userGender={userPersona.gender} initialContext={voiceAssistantInitialContext} mode={assistantTriggerMode} />
      <SettingsModal isOpen={showSettingsModal} onClose={() => setShowSettingsModal(false)} userPersona={userPersona} onUpdateUserPersona={setUserPersona} addToast={addToast} />
      <VerseSearchModal isOpen={showSearchModal} onClose={() => setShowSearchModal(false)} selectedTranslation={selectedTranslation.name} addToast={addToast} />
    </div>
  );
};
export default App;
