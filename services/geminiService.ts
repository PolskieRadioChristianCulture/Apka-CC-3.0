
import { GoogleGenAI, Type, Modality, LiveServerMessage, LiveSession } from "@google/genai";
import { BibleVerse, WeatherData, StrategicStep, AISuggestion, AISuggestionType, UserGender, FoundVerse } from "../types";

// Fix: Always use process.env.API_KEY directly in the initialization object.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper functions for audio encoding/dekodowania
export function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export function createBlob(data: Float32Array): { data: string; mimeType: string } {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

// Live Session Connection
export type LiveCallbacks = {
  onopen: () => void;
  onmessage: (message: LiveServerMessage) => void;
  onerror: (e: ErrorEvent) => void;
  onclose: (e: CloseEvent) => void;
};

export async function connectLiveSession(
  callbacks: LiveCallbacks, 
  baseSystemInstruction: string, // Now accepts a base instruction
  dailyVerseContext: BibleVerse | null,
  userName: string, // New parameter
  userGender: UserGender // New parameter
): Promise<LiveSession> {
  const contextParts = dailyVerseContext ? 
    `Kontekst wersetu dnia:
    Werset: "${dailyVerseContext.text}" (${dailyVerseContext.reference})
    Refleksja: "${dailyVerseContext.reflection}"
    Modlitwa: "${dailyVerseContext.prayer}"
    Zastosowanie: "${dailyVerseContext.application}"` : "";

  const genderedSalutation = userGender === 'male' ? 'synu Króla' : userGender === 'female' ? 'córko Króla' : 'ukończone dziecko Boże';
  const nameSalutation = userName ? `, ${userName},` : '';

  const finalSystemInstruction = `
    ${baseSystemInstruction}
    Pamiętaj o kontekście biblijnym i chrystocentrycznym.
    Unikaj terminologii katolickiej (np. "sakrament", "spowiedź" – zamiast tego "wyznanie grzechów").
    Zwracaj się do użytkownika bezpośrednio, jako do ${genderedSalutation}${nameSalutation}.
    ${contextParts}
  `;

  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks,
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }, // Wybrana głos AI
      },
      systemInstruction: finalSystemInstruction,
      inputAudioTranscription: {}, // Włącz transkrypcję dla wejścia użytkownika
      outputAudioTranscription: {}, // Włącz transkrypcję dla wyjścia modelu
    },
  });
}


export async function fetchDailySpiritualContent(
  date: string, 
  translation: string = "Biblia Warszawska (BW)", 
  isRandom: boolean = false
): Promise<BibleVerse> {
  try {
    const contextPrompt = isRandom 
      ? `Wygeneruj LOSOWY, inspirujący werset biblijny (inny niż typowy werset dnia). Nie sugeruj się datą.`
      : `Wygeneruj inspirujący werset biblijny oraz treść motywacyjną na dzień ${date} w roku 2026.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `${contextPrompt}
      Użyj przekładu biblijnego: ${translation}. Postaraj się, aby tekst wersetu odpowiadał dokładnie brzmieniu w tym wydaniu.
      
      Struktura odpowiedzi JSON:
      1. reference: Krótka referencja (np. Jan 1:14).
      2. text: Treść wersetu w przekładzie ${translation}.
      3. reflection: Krótkie, mocne zdanie opisujące charakter Jezusa (WAŻNE: Nie dodawaj prefiksu "Być jak Jezus", zacznij od razu od opisu cechy, np. "Jezus, który ucisza burze Twojego serca").
      4. commentary: Treść główna "Jezus, który przemienia codzienność" — rozpisz jak Jezus działa w zwyczajności w kontekście tego wersetu.
      5. callToAction: Sekcja "Apel do serca" — konkretne wezwanie do podjęcia decyzji dzisiaj.
      6. blessing: Sekcja "Czas oczyszczenia" — pytanie retoryczne lub zachęta do autorefleksji.
      7. prayer: Modlitwa zaczynająca się od "Panie Jezu...".
      8. application: Sekcja "Zastosowanie" — jedno konkretne zadanie na dziś.
      
      Język: Dostojna, współczesna polszczyzna. Unikaj powtórzeń wersetu w komentarzu.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reference: { type: Type.STRING },
            text: { type: Type.STRING },
            reflection: { type: Type.STRING },
            commentary: { type: Type.STRING },
            callToAction: { type: Type.STRING },
            blessing: { type: Type.STRING },
            prayer: { type: Type.STRING },
            application: { type: Type.STRING }
          },
          required: ["reference", "text", "reflection", "commentary", "callToAction", "blessing", "prayer", "application"]
        }
      }
    });

    const result = JSON.parse(response.text);
    return result as BibleVerse;
  } catch (error) {
    console.error("Error fetching spiritual content:", error);
    return {
      reference: "Jan 1:14",
      text: "A Słowo ciałem się stało i zamieszkało wśród nas…",
      reflection: "Jezus, który wybiera bliskość z człowiekiem",
      commentary: "Jezus nie przyszedł tylko na wyjątkowe chwile. Nie zatrzymał się na wielkich wydarzeniach. Zamieszkał pośród ludzi. W zwyczajności dni, rozmów, pracy i odpoczynku. Być jak Jezus to pozwolić Mu wejść w codzienność — tam, gdzie życie bywa proste, czasem trudne, a często niezauważalne. To właśnie tam Jego obecność przemienia serce najgłębiej.",
      callToAction: "Nie czekaj na „lepszy moment”, by żyć z Bogiem. On jest gotów być obecny w tym, co dziś.",
      blessing: "Czy nie oddzielasz życia duchowego od zwykłych spraw dnia? Zapytaj Jezusa, jak chce być obecny w Twojej codzienności.",
      prayer: "Panie Jezu, dziękuję Ci, że przyszedłeś do mojego świata. Ucz mnie zapraszać Cię do każdej chwili — do pracy, relacji i decyzji. Niech moje życie stanie się miejscem Twojej obecności. Amen.",
      application: "Wykonaj dziś jedną zwykłą czynność z myślą o Bogu. Niech stanie się modlitwą."
    } as any;
  }
}

export async function fetchFullChapter(reference: string, translation: string): Promise<{ title: string; content: string }> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Jesteś lektorem Biblii. Twoim zadaniem jest dostarczenie PEŁNEGO tekstu rozdziału, z którego pochodzi werset: "${reference}".
      
      1. Zidentyfikuj Księgę i Rozdział na podstawie referencji "${reference}".
      2. Wygeneruj PEŁNY tekst tego konkretnego rozdziału w języku polskim, używając przekładu: "${translation}".
      3. Tekst sformatuj w Markdown, używając pogrubień dla numerów wersetów (np. **1.** Na początku było...).
      4. Zwróć dane w formacie JSON.

      Język: Polski.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Tytuł rozdziału, np. Ewangelia Jana, Rozdział 1" },
            content: { type: Type.STRING, description: "Pełna treść rozdziału w formacie Markdown" }
          },
          required: ["title", "content"]
        }
      }
    });

    const result = JSON.parse(response.text);
    return result;
  } catch (error) {
    console.error("Error fetching full chapter:", error);
    return {
      title: "Błąd pobierania",
      content: "Przepraszamy, nie udało się pobrać treści rozdziału. Spróbuj ponownie później."
    };
  }
}

export async function generateStrategicStepsForGoal(
  goalTitle: string, 
  userName: string, 
  userGender: UserGender
): Promise<StrategicStep[]> {
  const genderedTerm = userGender === 'male' ? 'mężu Boży' : userGender === 'female' ? 'wojowniczko Chrystusa' : 'Ludzie Boży';
  const personalizedGreeting = userName ? `Drogi ${userName}, ${genderedTerm}` : genderedTerm;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview", // Using pro model for more complex reasoning
      contents: `Wygeneruj od 3 do 5 strategicznych kroków dla osiągnięcia długoterminowego celu duchowego: "${goalTitle}".
      Każda wskazówka musi być **biblijna i chrystocentryczna**, z naciskiem na osobistą relację z Chrystusem.
      **NIGDY nie używaj terminologii katolickiej**, takiej jak "sakrament", "spowiedź" (użyj "wyznanie grzechów"), "sakrament pojednania".
      Używaj personalizowanego, inspirującego języka, np. "${personalizedGreeting}".
      
      Dla każdego kroku podaj krótki tytuł, zwięzły opis oraz obszerne wskazówki, które zawierają porady:
      - biblijne podstawy
      - duchowa motywacja
      - aspekt psychologiczny w świetle wiary
      - wyznanie grzechów i modlitwa
      - dziennik interakcji z Bogiem
      - praktyczne zastosowanie
      
      Formatuj wskazówki jako spójny tekst w Markdown, używając nagłówków (np. ## Biblijne podstawy), list i pogrubień, aby były czytelne i angażujące.

      Struktura odpowiedzi JSON: tablica obiektów, gdzie każdy obiekt to jeden krok strategiczny:
      [{
        "id": "[unikalne ID]",
        "title": "[Tytuł kroku, np. Fundament w Słowie i Modlitwie]",
        "description": "[Krótki opis, np. Rozwój osobistej relacji z Bogiem poprzez regularne studiowanie Biblii i modlitwę.]",
        "guidance": "[Szczegółowe wskazówki w Markdown, np. '## Biblijne podstawy\\nCytaty z Pisma Świętego...\\n\\n## Duchowa motywacja...\\n\\n## Psychologiczne aspekty w świetle wiary...\\n\\n## Dziennik interakcji z Bogiem...\\n\\n## Praktyczne zastosowanie...']",
        "completed": false
      }]
      
      Język: Dostojna, współczesna polszczyzna.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              guidance: { type: Type.STRING },
              completed: { type: Type.BOOLEAN },
            },
            required: ["id", "title", "description", "guidance", "completed"]
          }
        }
      }
    });

    const result = JSON.parse(response.text);
    return result as StrategicStep[];
  } catch (error) {
    console.error("Error generating strategic steps:", error);
    // Return a default, simple step in case of error
    return [{
      id: "default-step-1",
      title: "Zacznij od prostoty z Chrystusem",
      description: "Skup się na jednym małym kroku dziennie, aby budować fundament Twojej wiary.",
      guidance: "## Biblijne podstawy\n*Jakub 1:22* - 'Bądźcie zaś wykonawcami Słowa, a nie tylko słuchaczami, oszukującymi samych siebie.' Pamiętaj, córko/synu Króla, że Słowo Boże jest lampą dla Twoich stóp i światłem na Twojej ścieżce (*Psalm 119:105*).\n\n## Duchowa motywacja\nPamiętaj, że każdy wielki cel duchowy zaczyna się od małego kroku w posłuszeństwie Chrystusowi. On jest Twoją siłą i inspiracją. On widzi Twoje wysiłki i honoruje Twoje serce, nie perfekcję.\n\n## Psychologiczne aspekty w świetle wiary\nMałe, konsekwentne działania w wierze budują nawyk i poczucie sprawczości, wzmacniając Twoje zaufanie do Boga. To buduje odporność ducha i pokój serca, który przewyższa wszelkie zrozumienie (*Filipian 4:7*).\n\n## Wyznanie grzechów i modlitwa\nPrzyjdź śmiało przed tron łaski, wyznaj swoje grzechy, wiedząc, że On jest wierny i sprawiedliwy, by nam grzechy przebaczyć i oczyścić nas z wszelkiej nieprawości (*1 Jana 1:9*). Modlitwa to Twoja osobista rozmowa z Ojcem, źródło siły i mądrości.\n\n## Dziennik interakcji z Bogiem\nZapisuj swoje przemyślenia, objawienia ze Słowa i odpowiedzi na modlitwy. To buduje pomnik Bożej wierności w Twoim życiu i pomoże Ci dostrzec Jego prowadzenie w każdym dniu.\n\n## Praktyczne zastosowanie\nWybierz jedną rzecz, którą możesz zrobić dzisiaj, aby przybliżyć się do Chrystusa i zrób ją. Nastaw sobie przypomnienie, aby pozostać wiernym swojemu postanowieniu.",
      completed: false,
    }];
  }
}

export async function searchBibleVerses(query: string, translation: string): Promise<FoundVerse[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Jako biblista i teolog, znajdź dokładnie 3 wersety biblijne najlepiej pasujące do hasła: "${query}".
      Zastosuj zasadę hermeneutyczną "Scriptura scripturam interpretatur" (Pismo interpretuje Pismo) – wersety powinny się wzajemnie uzupełniać, pokazując pełniejszy obraz tematu.
      Użyj przekładu: ${translation}.
      
      Dla każdego wersetu podaj:
      - reference: Siglum (np. Rz 8:28)
      - text: Treść wersetu
      - connection: Krótkie (1-2 zdania) wyjaśnienie, dlaczego ten werset pasuje do hasła i jak łączy się z pozostałymi (klucz hermeneutyczny).

      Format odpowiedzi: JSON Array obiektów FoundVerse.
      Język: Polski.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              reference: { type: Type.STRING },
              text: { type: Type.STRING },
              connection: { type: Type.STRING }
            },
            required: ["reference", "text", "connection"]
          }
        }
      }
    });

    const result = JSON.parse(response.text);
    return result as FoundVerse[];
  } catch (error) {
    console.error("Error searching bible verses:", error);
    return [];
  }
}

export async function generateVerseBackground(verseText: string, reflection: string): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `Stwórz spokojne, inspirujące tło obrazu, które będzie pasować do wersetu biblijnego i refleksji. Obraz powinien być estetyczny, bez tekstu i elementów rozpraszających, idealny jako tło dla cytatu. Użyj fraz: elegant dark mode, gold accents, divine light, minimalist sacred art. Werset: "${verseText}". Refleksja: "${reflection}"`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
        },
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating verse background:", error);
    return null;
  }
}

export async function generateAISuggestions(
  type: AISuggestionType,
  dailyVerseContext: BibleVerse | null,
  userName: string, // New parameter
  userGender: UserGender // New parameter
): Promise<AISuggestion[]> {
  let prompt = "";
  const genderedSalutation = userGender === 'male' ? 'synu Króla' : userGender === 'female' ? 'córko Króla' : 'ukończone dziecko Boże';
  const nameSalutation = userName ? `, ${userName},` : '';

  let basePrompt = `Jako asystent AI dla wierzącego, generuj sugestie w języku polskim. Każda sugestia musi być **biblijna i chrystocentryczna**, z naciskiem na osobistą relację z Chrystusem. 
  **NIGDY nie używaj terminologii katolickiej**, takiej jak "sakrament", "spowiedź" (użyj "wyznanie grzechów"), "sakrament pojednania".
  Używaj personalizowanego, inspirującego języka, zwracając się do użytkownika jako ${genderedSalutation}${nameSalutation}.
  Struktura odpowiedzi JSON: tablica obiektów, gdzie każdy obiekt to jedna sugestia:
  [{
    "id": "[unikalne ID]",
    "title": "[Krótki tytuł sugestii]",
    "content": "[Szczegółowa, inspirująca treść sugestii]"
  }]
  Wygeneruj 3-5 sugestii.`;

  const verseContext = dailyVerseContext ? 
    `Kontekst wersetu dnia:
    Werset: "${dailyVerseContext.text}" (${dailyVerseContext.reference})
    Refleksja: "${dailyVerseContext.reflection}"
    Modlitwa: "${dailyVerseContext.prayer}"
    Zastosowanie: "${dailyVerseContext.application}"` : "";

  if (type === 'sanctification') {
    prompt = `${basePrompt}
    Twoim zadaniem jest wygenerowanie inspirujących pomysłów na **uświęcenie osobiste i rozwój duchowy**, w oparciu o Słowo Boże. Skoncentruj się na wzroście w wierze, miłości, cierpliwości, modlitwie, studiowaniu Biblii, posłuszeństwie Duchowi Świętemu i naśladowaniu Chrystusa.
    ${verseContext}`;
  } else { // type === 'evangelism'
    prompt = `${basePrompt}
    Twoim zadaniem jest wygenerowanie praktycznych i inspirujących pomysłów na **dzielenie się Ewangelią i misję Christian Culture**. Skoncentruj się na tym, jak ${genderedSalutation} może skutecznie i autentycznie dotykać serc ludzi, będąc światłem i solą w społeczeństwie, w codziennych sytuacjach.
    ${verseContext}`;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              content: { type: Type.STRING },
            },
            required: ["id", "title", "content"]
          }
        }
      }
    });

    const results = JSON.parse(response.text);
    return results.map((item: Omit<AISuggestion, 'type'>) => ({ ...item, type }));
  } catch (error) {
    console.error(`Error generating AI suggestions for ${type}:`, error);
    return [{
      id: "default-ai-suggestion",
      title: "Błąd generowania sugestii",
      content: "Przepraszamy, nie udało się wygenerować sugestii AI. Spróbuj ponownie później.",
      type: type,
    }];
  }
}

export async function fetchLocalWeather(lat?: number, lon?: number): Promise<WeatherData | null> {
  // Weather implementation...
  return null;
}
