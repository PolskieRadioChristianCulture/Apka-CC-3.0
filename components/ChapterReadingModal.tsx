
import React from 'react';

interface ChapterReadingModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string | null;
  content: string | null;
  loading: boolean;
  translationName: string;
}

// Simple Markdown renderer for the chapter content
const renderChapterContent = (text: string) => {
  if (!text) return null;
  
  // Replace bold markers with span
  const formattedText = text
    .replace(/\*\*(.*?)\*\*/g, '<span class="text-[#C5A059] font-black mr-1">$1</span>') // Bold verse numbers in gold
    .replace(/\n\n/g, '<br /><br />') // Paragraphs
    .replace(/\n/g, '<br />');

  return <div dangerouslySetInnerHTML={{ __html: formattedText }} />;
};

export const ChapterReadingModal: React.FC<ChapterReadingModalProps> = ({ 
  isOpen, 
  onClose, 
  title, 
  content, 
  loading,
  translationName 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] bg-zinc-50 dark:bg-black flex flex-col animate-fade-in-scale-up">
      {/* Header */}
      <div className="flex-shrink-0 px-6 py-6 sm:px-12 flex justify-between items-center border-b border-zinc-200 dark:border-zinc-900 bg-white dark:bg-black">
        <div>
           <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white uppercase tracking-tighter">
             {loading ? "Ładowanie..." : title}
           </h2>
           <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">
             {translationName}
           </p>
        </div>
        <button 
          onClick={onClose}
          className="p-3 bg-zinc-100 dark:bg-zinc-900 rounded-full text-zinc-500 hover:text-[#C5A059] transition-colors"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 sm:p-12 lg:px-24">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full space-y-4 opacity-50">
            <svg className="animate-spin w-10 h-10 text-[#C5A059]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="text-xs font-black uppercase tracking-widest text-zinc-500">Pobieram treść rozdziału...</p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto prose prose-lg dark:prose-invert prose-p:font-serif prose-p:text-zinc-700 dark:prose-p:text-zinc-300 prose-p:leading-loose">
             {renderChapterContent(content || "")}
             
             <div className="mt-16 pt-8 border-t border-zinc-200 dark:border-zinc-900 text-center">
               <p className="text-xs text-zinc-400 italic">Koniec rozdziału</p>
               <button 
                 onClick={onClose}
                 className="mt-6 px-8 py-3 bg-[#C5A059] text-black font-black text-xs uppercase tracking-widest rounded-xl hover:scale-105 transition-transform"
               >
                 Wróć do rozważań
               </button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};
