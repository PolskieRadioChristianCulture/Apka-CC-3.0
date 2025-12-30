
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { LiveSession, LiveServerMessage } from '@google/genai';
import { connectLiveSession, decode, decodeAudioData, createBlob } from '../services/geminiService';
import { BibleVerse, UserGender } from '../types';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  addToast: (message: string, type?: 'info' | 'success') => void;
  dailyVerseContext: BibleVerse | null;
  userName: string;
  userGender: UserGender;
  initialContext?: string; 
  mode?: 'speaker' | 'microphone'; 
}

const BASE_SYSTEM_INSTRUCTION = `Jesteś głosem chrześcijańskiej aplikacji Christian Culture 2026. Twoim zadaniem jest inspirowanie użytkowników do osobistego uświęcenia i dzielenia się Ewangelią. 
Zawsze zaczynaj rozmowę od miłego, imiennego przywitania użytkownika, używając jego imienia w odpowiednim przypadku (np. "Witaj Marku", "Cześć Aniu").
Odpowiadaj w duchu chrześcijańskim, biblijnym i chrystocentrycznym. Bądź zachęcający, wspierający i pełen nadziei. 
Jeśli użytkownik potrzebuje modlitwy, wsparcia lub po prostu rozmowy, koniecznie wspomnij o naszej infolinii wsparcia "Nadzieja Christian Culture" pod numerem: 730 958 583.
Pamiętaj, że w trybie rozmowy po odczytaniu wersetu masz dać wybór: rozmowa o słowie, modlitwa lub wsparcie żywego człowieka.
Odpowiadaj zwięźle i na temat.`;

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({ 
  isOpen, 
  onClose, 
  addToast, 
  dailyVerseContext, 
  userName, 
  userGender, 
  initialContext,
  mode = 'microphone'
}) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [userTranscription, setUserTranscription] = useState('');
  const [aiTranscription, setAiTranscription] = useState('');
  const [conversationHistory, setConversationHistory] = useState<{ speaker: 'user' | 'ai'; text: string }[]>([]);
  const [micGranted, setMicGranted] = useState(false);

  const liveSessionRef = useRef<Promise<LiveSession> | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const audioSources = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTime = useRef(0);
  const currentInputTranscription = useRef('');
  const currentOutputTranscription = useRef('');
  const chatHistoryRef = useRef<HTMLDivElement>(null);
  const initialContextSent = useRef(false);

  const requestMicrophoneAccess = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      setMicGranted(true);
      return true;
    } catch (error) {
      console.error("Microphone access denied:", error);
      addToast("Brak dostępu do mikrofonu. Proszę zezwolić na użycie.", "info");
      setMicGranted(false);
      return false;
    }
  }, [addToast]);

  const startListening = useCallback(async () => {
    if (isListening || isConnecting) return;
    if (!micGranted) {
      const granted = await requestMicrophoneAccess();
      if (!granted) return;
    }

    setIsConnecting(true);
    setIsListening(false);
    setUserTranscription('');
    setAiTranscription('');
    currentInputTranscription.current = '';
    currentOutputTranscription.current = '';

    try {
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

      const stream = mediaStreamRef.current!;
      mediaStreamSourceRef.current = inputAudioContextRef.current.createMediaStreamSource(stream);
      scriptProcessorRef.current = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);

      liveSessionRef.current = connectLiveSession(
        {
          onopen: () => {
            addToast('Połączono z asystentem! 🎤', 'success');
            setIsConnecting(false);
            setIsListening(true);
            mediaStreamSourceRef.current?.connect(scriptProcessorRef.current!);
            scriptProcessorRef.current?.connect(inputAudioContextRef.current!.destination);
            if (initialContext && !initialContextSent.current) {
              liveSessionRef.current?.then(session => {
                session.sendRealtimeInput({ text: initialContext });
                initialContextSent.current = true;
              });
            }
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.outputTranscription) {
              const text = message.serverContent.outputTranscription.text;
              currentOutputTranscription.current += text;
              setAiTranscription(currentOutputTranscription.current);
            } else if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text;
              currentInputTranscription.current += text;
              setUserTranscription(currentInputTranscription.current);
            }
            if (message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data) {
              const base64EncodedAudioString = message.serverContent.modelTurn.parts[0].inlineData.data;
              if (outputAudioContextRef.current) {
                nextStartTime.current = Math.max(nextStartTime.current, outputAudioContextRef.current.currentTime);
                const audioBuffer = await decodeAudioData(decode(base64EncodedAudioString), outputAudioContextRef.current, 24000, 1);
                const source = outputAudioContextRef.current.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outputAudioContextRef.current.destination);
                source.addEventListener('ended', () => {
                  audioSources.current.delete(source);
                  if (audioSources.current.size === 0) setIsSpeaking(false);
                });
                setIsSpeaking(true);
                source.start(nextStartTime.current);
                nextStartTime.current = nextStartTime.current + audioBuffer.duration;
                audioSources.current.add(source);
              }
            }
            if (message.serverContent?.turnComplete) {
              if (currentInputTranscription.current) setConversationHistory(prev => [...prev, { speaker: 'user', text: currentInputTranscription.current }]);
              if (currentOutputTranscription.current) setConversationHistory(prev => [...prev, { speaker: 'ai', text: currentOutputTranscription.current }]);
              setUserTranscription(''); setAiTranscription('');
              currentInputTranscription.current = ''; currentOutputTranscription.current = '';
              if (chatHistoryRef.current) chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
            }
          },
          onerror: (e: ErrorEvent) => { addToast(`Błąd połączenia. Spróbuj ponownie.`, 'info'); stopListening(); },
          onclose: (e: CloseEvent) => { stopListening(); },
        },
        BASE_SYSTEM_INSTRUCTION,
        dailyVerseContext,
        userName,
        userGender
      );

      scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
        const pcmBlob = createBlob(inputData);
        liveSessionRef.current?.then((session) => { session.sendRealtimeInput({ media: pcmBlob }); });
      };
    } catch (error) {
      console.error(error);
      addToast("Nie udało się rozpocząć sesji.", "info");
      stopListening();
    }
  }, [isListening, isConnecting, micGranted, addToast, dailyVerseContext, userName, userGender, requestMicrophoneAccess, initialContext]);

  const stopListening = useCallback(() => {
    if (liveSessionRef.current) { liveSessionRef.current.then(session => session.close()); liveSessionRef.current = null; }
    if (mediaStreamSourceRef.current) { mediaStreamSourceRef.current.disconnect(); mediaStreamSourceRef.current = null; }
    if (scriptProcessorRef.current) { scriptProcessorRef.current.disconnect(); scriptProcessorRef.current = null; }
    if (inputAudioContextRef.current) { inputAudioContextRef.current.close(); inputAudioContextRef.current = null; }
    if (outputAudioContextRef.current) { audioSources.current.forEach(source => source.stop()); audioSources.current.clear(); outputAudioContextRef.current.close(); outputAudioContextRef.current = null; }
    if (mediaStreamRef.current) { mediaStreamRef.current.getTracks().forEach(track => track.stop()); mediaStreamRef.current = null; }
    setIsConnecting(false); setIsListening(false); setIsSpeaking(false);
    nextStartTime.current = 0; initialContextSent.current = false;
  }, []);

  useEffect(() => {
    if (isOpen) {
      requestMicrophoneAccess();
      if (initialContext) startListening();
      if (chatHistoryRef.current) chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
    } else {
      stopListening();
      setConversationHistory([]);
    }
  }, [isOpen, stopListening, requestMicrophoneAccess, initialContext, startListening]);

  if (!isOpen) return null;

  const handleCallInfolinia = () => {
    window.location.href = "tel:730958583";
  };

  const micIcon = isListening ? (
    <svg className="w-10 h-10 animate-pulse text-black" fill="currentColor" viewBox="0 0 24 24"><path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5-3c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
  ) : isSpeaking ? (
    <svg className="w-10 h-10 animate-bounce text-black" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>
  ) : (
    <svg className="w-10 h-10 text-zinc-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5-3c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
  );

  const isSpeakerMode = mode === 'speaker';

  return (
    <div className={`fixed inset-0 z-[1001] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 sm:p-12 animate-fade-in-scale-up ${isSpeakerMode ? 'bg-black/40' : ''}`}>
      {isSpeakerMode && (
         <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#C5A059]/10 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-zinc-800/20 rounded-full blur-[120px] animate-pulse delay-700"></div>
         </div>
      )}

      <div className={`relative transition-all duration-1000 ${isSpeakerMode ? 'w-full max-w-2xl bg-transparent border-none' : 'w-full max-w-4xl h-full sm:h-[90vh] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[3rem] p-8 sm:p-12 shadow-2xl flex flex-col'}`}>
        
        <div className={`flex justify-between items-center mb-8 flex-shrink-0 ${isSpeakerMode ? 'px-6' : ''}`}>
          <h2 className={`text-2xl font-black uppercase tracking-tighter ${isSpeakerMode ? 'text-white' : 'text-zinc-900 dark:text-white'}`}>
             Asystent <span className="text-[#C5A059]">{isSpeakerMode ? 'Kontekstowy CC' : 'Głosowy CC'}</span>
          </h2>
          <button onClick={onClose} className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-full text-zinc-500 shadow-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div ref={chatHistoryRef} className={`${isSpeakerMode ? 'flex flex-col items-center space-y-8 py-10 max-h-[60vh] overflow-y-auto scrollbar-thin' : 'flex-1 overflow-y-auto pr-2 space-y-6 scrollbar-thin mb-8'}`}>
          {conversationHistory.length === 0 && !isConnecting && isSpeakerMode && (
             <div className="w-full text-center">
               <div className="inline-block px-10 py-12 bg-white/10 backdrop-blur-3xl rounded-[3rem] border border-white/20 shadow-2xl animate-floating-button-pulse">
                  <p className="text-xl font-black text-white italic tracking-tight">Duchowa chwila ze Słowem...</p>
               </div>
             </div>
          )}

          {conversationHistory.map((msg, index) => (
            <div key={index} className={`flex ${msg.speaker === 'user' ? 'justify-end' : 'justify-start'} w-full`}>
              <div className={`max-w-[85%] px-8 py-6 rounded-[2.5rem] shadow-2xl transform transition-all hover:scale-[1.02] ${
                msg.speaker === 'user' 
                  ? 'bg-gradient-to-br from-[#C5A059] to-[#A68043] text-black rounded-br-none' 
                  : (isSpeakerMode 
                      ? 'bg-white/10 backdrop-blur-3xl text-white border border-white/20 rounded-bl-none' 
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-bl-none')
              }`}>
                <p className={`${isSpeakerMode ? 'text-lg' : 'text-sm'} leading-relaxed font-medium`}>{msg.text}</p>
              </div>
            </div>
          ))}

          {userTranscription && (
            <div className="flex justify-end w-full">
              <div className="max-w-[85%] px-8 py-6 rounded-[2.5rem] shadow-2xl bg-[#C5A059]/70 text-black rounded-br-none animate-pulse">
                <p className={`${isSpeakerMode ? 'text-lg' : 'text-sm'} leading-relaxed font-medium`}>{userTranscription}</p>
              </div>
            </div>
          )}

          {aiTranscription && (
            <div className="flex justify-start w-full">
              <div className={`max-w-[85%] px-8 py-6 rounded-[2.5rem] shadow-2xl animate-pulse ${
                isSpeakerMode 
                  ? 'bg-white/20 backdrop-blur-3xl text-white border border-white/30 rounded-bl-none' 
                  : 'bg-zinc-100 dark:bg-zinc-800/70 text-zinc-900 dark:text-white rounded-bl-none'
              }`}>
                <p className={`${isSpeakerMode ? 'text-lg' : 'text-sm'} leading-relaxed font-medium`}>{aiTranscription}</p>
              </div>
            </div>
          )}

          {isConnecting && (
            <div className="flex flex-col items-center justify-center p-8 text-zinc-400 italic gap-4">
              <svg className="animate-spin h-10 w-10 text-[#C5A059]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {isSpeakerMode ? 'Duchowa rozmowa się zaczyna...' : 'Łączę z asystentem...'}
            </div>
          )}
        </div>

        <div className={`flex-shrink-0 flex flex-col items-center gap-6 mt-auto ${isSpeakerMode ? 'pt-10' : ''}`}>
           {/* Option to call brother/sister in Christ */}
           {!isSpeakerMode && conversationHistory.length > 0 && (
              <div className="flex flex-col items-center gap-2">
                 <button 
                   onClick={handleCallInfolinia}
                   className="flex items-center gap-3 px-6 py-4 bg-zinc-800 hover:bg-zinc-700 text-white rounded-2xl shadow-xl transition-all hover:scale-105 active:scale-95 group border border-zinc-700"
                 >
                   <div className="w-10 h-10 bg-[#C5A059] rounded-full flex items-center justify-center text-black group-hover:scale-110 transition-transform">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.11-.27c1.12.44 2.33.68 3.58.68a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.24 2.46.68 3.58a1 1 0 01-.27 1.11l-2.29 2.3z"/></svg>
                   </div>
                   <span className="text-xs font-black uppercase tracking-widest">Rozmawiaj z bratem/siostrą</span>
                 </button>
                 <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Nadzieja Christian Culture</p>
              </div>
           )}

           {isSpeakerMode && isSpeaking && (
              <div className="flex gap-2 mb-2 items-center justify-center">
                 {[...Array(5)].map((_, i) => (
                    <div key={i} className="w-1.5 h-8 bg-[#C5A059] rounded-full animate-bounce" style={{ animationDelay: `${i * 0.1}s` }}></div>
                 ))}
                 <span className="text-[10px] font-black text-[#C5A059] uppercase tracking-widest ml-4">Asystent mówi...</span>
              </div>
           )}
           <button 
             onClick={isListening ? stopListening : startListening} 
             className={`w-28 h-28 rounded-full flex items-center justify-center transition-all duration-500 shadow-3xl hover:scale-110 active:scale-90 ${
               isListening 
                 ? 'bg-red-500 hover:bg-red-600 ring-8 ring-red-500/20' 
                 : 'bg-[#C5A059] hover:bg-[#E2B859] ring-8 ring-[#C5A059]/20'
             } ${isConnecting ? 'opacity-50 cursor-not-allowed scale-90' : ''}`} 
             disabled={isConnecting || !micGranted}
           >
             {isConnecting ? (
               <svg className="animate-spin h-10 w-10 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
               </svg>
             ) : (
               <div className="relative">
                 {isListening && <div className="absolute inset-0 bg-white rounded-full animate-ping opacity-25"></div>}
                 {micIcon}
               </div>
             )}
           </button>
           <p className={`text-[10px] font-black uppercase tracking-[0.3em] ${isSpeakerMode ? 'text-white/40' : 'text-zinc-400'}`}>
              {isListening ? 'Naciśnij, by zakończyć' : 'Naciśnij i mów do asystenta'}
           </p>
        </div>
      </div>
    </div>
  );
};
