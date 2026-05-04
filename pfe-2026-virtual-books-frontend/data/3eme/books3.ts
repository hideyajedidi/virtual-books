// data/books3.ts  â€”  MOCK DATA 3Ã¨me annÃ©e

export interface Book3 {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  emoji: string;
  color: string;
  colorLight: string;
  colorBorder: string;
  colorDark: string;
  progress: number;
  totalLessons: number;
  completedLessons: number;
  totalChapters: number;
  grade: number;
  soundText: string;
  category: string;
  language: "ar" | "fr";
}

export const BOOKS_3EME_ANNEE: Book3[] = [
  {
    id: 1,
    slug: "qiraa-3",
    title: "Ù‚ÙØ±ÙŽØ§Ø¡ÙŽØ©",
    subtitle: "Ø§Ù„Ù‚Ø±Ø§Ø¡Ø© ÙˆØ§Ù„Ù†ØµÙˆØµ Ø§Ù„Ø£Ø¯Ø¨ÙŠØ©",
    emoji: "ðŸ“–",
    color: "#2563EB",
    colorLight: "#EFF6FF",
    colorBorder: "#BFDBFE",
    colorDark: "#1E40AF",
    progress: 60,
    totalLessons: 20,
    completedLessons: 12,
    totalChapters: 5,
    grade: 3,
    soundText: "Ù‚ÙØ±Ø§Ø¡Ø©ØŒ ÙƒØªØ§Ø¨ Ø§Ù„Ù‚Ø±Ø§Ø¡Ø© Ù„Ù„Ø³Ù†Ø© Ø§Ù„Ø«Ø§Ù„Ø«Ø©",
    category: "Ù„ØºØ© Ø¹Ø±Ø¨ÙŠØ©",
    language: "ar",
  },
  {
    id: 2,
    slug: "tamarin-3",
    title: "ØªÙ…Ø§Ø±ÙŠÙ†",
    subtitle: "Ø§Ù„ØªÙ…Ø§Ø±ÙŠÙ† ÙˆØ§Ù„ØªØ·Ø¨ÙŠÙ‚Ø§Øª",
    emoji: "âœï¸",
    color: "#059669",
    colorLight: "#ECFDF5",
    colorBorder: "#A7F3D0",
    colorDark: "#047857",
    progress: 35,
    totalLessons: 18,
    completedLessons: 6,
    totalChapters: 4,
    grade: 3,
    soundText: "ØªÙ…Ø§Ø±ÙŠÙ†ØŒ ÙƒØªØ§Ø¨ Ø§Ù„ØªÙ…Ø§Ø±ÙŠÙ† Ù„Ù„Ø³Ù†Ø© Ø§Ù„Ø«Ø§Ù„Ø«Ø©",
    category: "ØªÙ…Ø§Ø±ÙŠÙ†",
    language: "ar",
  },
  {
    id: 3,
    slug: "hseb-i9adh-3",
    title: "Ø¥ÙŠÙ‚Ø§Ø¸",
    subtitle: "Ø§Ù„Ø±ÙŠØ§Ø¶ÙŠØ§Øª ÙˆØ§Ù„Ø¹Ù„ÙˆÙ…",
    emoji: "🦁",
    color: "#D97706",
    colorLight: "#FFFBEB",
    colorBorder: "#FDE68A",
    colorDark: "#B45309",
    progress: 75,
    totalLessons: 22,
    completedLessons: 17,
    totalChapters: 6,
    grade: 3,
    soundText: "Ø¥ÙŠÙ‚Ø§Ø¸ØŒ ÙƒØªØ§Ø¨ Ø§Ù„Ø±ÙŠØ§Ø¶ÙŠØ§Øª ÙˆØ§Ù„Ø¹Ù„ÙˆÙ… Ù„Ù„Ø³Ù†Ø© Ø§Ù„Ø«Ø§Ù„Ø«Ø©",
    category: "Ø±ÙŠØ§Ø¶ÙŠØ§Øª ÙˆØ¹Ù„ÙˆÙ…",
    language: "ar",
  },
  {
    id: 4,
    slug: "francais-3",
    title: "FranÃ§ais",
    subtitle: "Lecture & expression Ã©crite",
    emoji: "ðŸ‡«ðŸ‡·",
    color: "#7C3AED",
    colorLight: "#F5F3FF",
    colorBorder: "#DDD6FE",
    colorDark: "#6D28D9",
    progress: 45,
    totalLessons: 16,
    completedLessons: 7,
    totalChapters: 4,
    grade: 3,
    soundText: "FranÃ§ais, livre de franÃ§ais pour la troisiÃ¨me annÃ©e",
    category: "FranÃ§ais",
    language: "fr",
  },
];

