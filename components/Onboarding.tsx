
import React, { useState, useEffect, useCallback } from 'react';

interface TutorialStep {
  title: string;
  description: string;
  targetId?: string;
}

const STEPS: TutorialStep[] = [
  {
    title: "APKA CC 3.0: Nowa Era",
    description: "Witaj w nowej odsłonie Twojego luksusowego planera. Wersja 3.0 to przede wszystkim <b>głęboka personalizacja</b>. Aplikacja zna teraz Twoje imię i płeć, dostosowując każde Słowo bezpośrednio do Twojego serca.",
  },
  {
    title: "Centrum Personalizacji",
    description: "Kliknij ikonę <b>zębatki</b> w prawym panelu, aby ustawić swój profil. Dzięki temu asystent AI będzie zwracał się do Ciebie jako do syna lub córki Króla, personalizując każdą poradę.",
    targetId: "tutorial-settings-icon",
  },
  {
    title: "AI: Strategiczne Cele",
    description: "Nowość! Teraz dla każdego celu duchowego AI wygeneruje dla Ciebie <b>indywidualną strategię</b> (kroki 5-10-15). To Twój osobisty plan treningu duchowego na drodze do wieczności.",
  },
  {
    title: "Asystent Głosowy CC",
    description: "W dolnym rogu znajdziesz przycisk asystenta. Możesz z nim <b>rozmawiać głosowo</b> o wersetach, swoich trudnościach i misji. To żywa interakcja ze Słowem Bożym.",
  },
  {
    title: "HalleluYah! Radio",
    description: "Radio zyskało nowy silnik audio z korektorem graficznym (EQ). Słuchaj inspiracji w najwyższej jakości, śledząc pulsujące wskaźniki mocy Bożego uwielbienia.",
    targetId: "tutorial-left-toggle",
  },
  {
    title: "Nawigacja i Gesty",
    description: "Pamiętaj: przesuwaj kciukiem od krawędzi ekranu, aby płynnie przełączać się między Tablicą a Twoim Planerem. Każdy element interfejsu reaguje na Twój dotyk.",
  },
  {
    title: "Wspólnie dla Pana",
    description: "APKA CC 3.0 to owoc wspólnej pasji. Twoje wsparcie pozwala nam tworzyć przyszłość chrześcijańskiej technologii. Kontakt: <a href='mailto:radiochristianculture@gmail.com' class='text-[#C5A059] font-bold hover:underline'>radiochristianculture@gmail.com</a>",
  }
];

interface OnboardingProps {
  onComplete: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = useCallback(() => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onComplete();
    }
  }, [currentStep, onComplete]);

  useEffect(() => {
    const step = STEPS[currentStep];
    const prevStep = STEPS[currentStep - 1];

    if (prevStep?.targetId) {
      const el = document.getElementById(prevStep.targetId);
      if (el) el.classList.remove('tutorial-highlight');
    }

    if (step.targetId) {
      const el = document.getElementById(step.targetId);
      if (el) {
        el.classList.add('tutorial-highlight');
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const onElementClick = () => setTimeout(handleNext, 100);
        el.addEventListener('click', onElementClick);
        return () => {
          el.removeEventListener('click', onElementClick);
          el.classList.remove('tutorial-highlight');
        };
      }
    }
  }, [currentStep, handleNext]);

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center px-6 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-black/85 backdrop-blur-2xl pointer-events-auto" onClick={handleNext} />
      <div className="relative z-[160] max-w-md w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[3rem] p-10 sm:p-12 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] pointer-events-auto animate-fade-in flex flex-col items-center">
        
        {/* Version Badge */}
        <div className="absolute top-6 left-10 px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full border border-zinc-200 dark:border-zinc-700">
          <span className="text-[8px] font-black text-[#C5A059] uppercase tracking-widest">APKA CC 3.0</span>
        </div>

        <button onClick={(e) => { e.stopPropagation(); onComplete(); }} className="absolute top-6 right-10 text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-[#C5A059]">Pomiń</button> 
        
        <div className="flex flex-col items-center text-center space-y-8 w-full mt-4">
          <div className="w-20 h-20 bg-gradient-to-br from-[#C5A059] to-[#A68043] rounded-[1.8rem] flex items-center justify-center text-white text-4xl shadow-2xl animate-floating-button-pulse">✨</div>
          <div className="space-y-4">
            <h3 className="text-xl font-black text-zinc-900 dark:text-white leading-tight tracking-tight">{STEPS[currentStep].title}</h3> 
            <p 
              className="text-zinc-500 dark:text-zinc-400 text-sm font-medium leading-relaxed" 
              dangerouslySetInnerHTML={{ __html: STEPS[currentStep].description }} 
            />
          </div>
          <div className="w-full flex items-center justify-between pt-8 border-t border-zinc-100 dark:border-zinc-800">
            <div className="flex gap-1.5">
              {STEPS.map((_, i) => (
                <div key={i} className={`h-1 rounded-full transition-all duration-500 ${i === currentStep ? 'w-8 bg-[#C5A059]' : 'w-1.5 bg-zinc-200 dark:bg-zinc-800'}`} />
              ))}
            </div>
            <button onClick={handleNext} className="px-8 py-4 bg-[#C5A059] text-black font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all">
              {currentStep === STEPS.length - 1 ? 'Zaczynamy' : 'Dalej'} 
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
