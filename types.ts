
export interface BibleVerse {
  reference: string;
  text: string;
  reflection: string;
  commentary?: string;
  prayer?: string;
  blessing?: string;
  callToAction?: string;
  application?: string;
}

export interface FoundVerse {
  reference: string;
  text: string;
  connection: string; // Wyjaśnienie hermeneutyczne/połączenie z tematem
}

export interface BibleTranslation {
  id: string;
  name: string;
  category: string;
}

export const BIBLE_TRANSLATIONS: BibleTranslation[] = [
  // 1. Współczesne przekłady głównego nurtu (Najpopularniejsze)
  { id: 'BT', name: 'Biblia Tysiąclecia (BT)', category: 'Współczesne (Najpopularniejsze)' },
  { id: 'BW', name: 'Biblia Warszawska (BW)', category: 'Współczesne (Najpopularniejsze)' },
  { id: 'BE', name: 'Biblia Ekumeniczna', category: 'Współczesne (Najpopularniejsze)' },
  { id: 'BSP', name: 'Edycja Świętego Pawła (BSP)', category: 'Współczesne (Najpopularniejsze)' },
  { id: 'BP', name: 'Biblia Poznańska (BP)', category: 'Współczesne (Najpopularniejsze)' },
  { id: 'BWP', name: 'Biblia Warszawsko-Praska', category: 'Współczesne (Najpopularniejsze)' },
  // 2. Przekłady ewangeliczne i literackie (Nowoczesne)
  { id: 'SNP', name: 'Biblia Ewangelicznego Instytutu Biblijnego (SNP)', category: 'Ewangeliczne i literackie (Nowoczesne)' },
  { id: 'NPD', name: 'Nowy Przekład Dynamiczny (NPD)', category: 'Ewangeliczne i literackie (Nowoczesne)' },
  { id: 'SZ', name: 'Słowo Życia', category: 'Ewangeliczne i literackie (Nowoczesne)' },
  { id: 'NBG', name: 'Nowa Biblia Gdańska (NBG)', category: 'Ewangeliczne i literackie (Nowoczesne)' },
  { id: 'UBG', name: 'Uwspółcześniona Biblia Gdańska (UBG)', category: 'Ewangeliczne i literackie (Nowoczesne)' },
  // 3. Przekłady historyczne i zabytki języka (Archaiczne)
  { id: 'BWU', name: 'Biblia Jakuba Wujka (1599)', category: 'Historyczne (Archaiczne)' },
  { id: 'BG', name: 'Biblia Gdańska (1632)', category: 'Historyczne (Archaiczne)' },
  { id: 'BB', name: 'Biblia Brzeska (1563)', category: 'Historyczne (Archaiczne)' },
  { id: 'BL', name: 'Biblia Leopolity (1561)', category: 'Historyczne (Archaiczne)' },
  { id: 'PSALTERZE', name: 'Psałterze (np. Floriański, Kochanowskiego)', category: 'Historyczne (Archaiczne)' },
  // 4. Inne przekłady specjalistyczne i wyznaniowe
  { id: 'BPK', name: 'Biblia Pierwszego Kościoła', category: 'Specjalistyczne i wyznaniowe' },
  { id: 'PNS', name: 'Przekład Nowego Świata', category: 'Specjalistyczne i wyznaniowe' },
];

export interface YouTubeChannel {
  id: string;
  name: string;
  url: string;
  description: string;
  icon: string;
}

export interface Prayer {
  id: string;
  content: string;
  completed: boolean;
  date: string;
  reminderTime?: string; // Format "HH:mm"
}

export interface DailyNote {
  date: string;
  content: string;
  reminderTime?: string; // Format "HH:mm"
}

export interface StrategicStep {
  id: string;
  title: string;
  description: string;
  guidance: string; // Combined biblical, motivational, psychological, practical advice as markdown
  completed: boolean;
  completedAt?: string; // ISO date string
}

export interface SpiritualGoal {
  id: string;
  title: string;
  description?: string; // Optional longer description for the goal
  active: boolean; // Is this goal currently being pursued?
  createdAt: string; // ISO date string
  strategicSteps: StrategicStep[]; // Array of strategic steps to achieve the goal
}

export interface DailyGoalProgress {
  date: string; // ISO date string for the day
  goalId: string;
  prayer: { completed: boolean; note?: string; };
  reading: { completed: boolean; note?: string; };
  action: { completed: boolean; note?: string; };
}

export interface WeatherData {
  temperature: string;
  condition: string;
  location: string;
  sources: { uri: string; title: string }[];
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'info' | 'success' | 'news';
}

export interface WidgetConfig {
  showWeather: boolean;
  showSpiritualQuote: boolean;
  showCommentary: boolean;
  showSocialBar: boolean;
  showCallToAction: boolean;
}

export type AISuggestionType = 'sanctification' | 'evangelism';

export interface AISuggestion {
  id: string;
  title: string;
  content: string;
  type: AISuggestionType;
}

export type UserGender = 'male' | 'female' | null;

export interface UserPersona {
  name: string;
  gender: UserGender;
}

export type MonthIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

export const MONTH_NAMES_PL = [
  "Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec",
  "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"
];

export const MONTH_NAMES_GENITIVE_PL = [
  "stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca",
  "lipca", "sierpnia", "września", "października", "listopada", "grudnia"
];

// Niedziela to 1. dzień, Sobota to 7. dzień (Sabat)
export const DAY_NAMES_PL = [
  "Niedziela", "Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"
];
