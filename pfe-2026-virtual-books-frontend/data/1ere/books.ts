// data/books.ts  —  MOCK DATA (à remplacer par API quand la BDD est prête)

export interface Book {
  id: number;
  slug: string;
  title: string;
  titleAr: string;
  subtitle: string;
  emoji: string;
  color: string;
  colorLight: string;
  shadow: string;
  badge?: string;
  progress: number;
  totalLessons: number;
  grade: number;
  soundText: string; // texte lu par le TTS
}

export const BOOKS_1ERE_ANNEE: Book[] = [
  {
    id: 1,
    slug: "qiraa",
    title: "قِرَاءَة",
    titleAr: "قِرَاءَة",
    subtitle: "القراءة والكتابة",
    emoji: "📖",
    color: "#FF6B9D",
    colorLight: "#FFF0F6",
    shadow: "#FF6B9D40",
    badge: undefined,
    progress: 65,
    totalLessons: 12,
    grade: 1,
    soundText: "قِراءة، كتاب القراءة والكتابة",
  },
  {
    id: 2,
    slug: "tamarin",
    title: "تمارين",
    titleAr: "تمارين",
    subtitle: "Activités & exercices",
    emoji: "✏️",
    color: "#FF8C42",
    colorLight: "#FFF5EE",
    shadow: "#FF8C4240",
    badge: undefined,
    progress: 30,
    totalLessons: 10,
    grade: 1,
    soundText: "تمارين، كتاب التمارين والأنشطة",
  },
  {
    id: 3,
    slug: "riadiyat",
    title: "رِيَاضِيَّات",
    titleAr: "رِيَاضِيَّات",
    subtitle: "الأرقام والحساب",
    emoji: "🔢",
    color: "#6BCB77",
    colorLight: "#F0FFF2",
    shadow: "#6BCB7740",
    badge: undefined,
    progress: 20,
    totalLessons: 44,
    grade: 1,
    soundText: "رِياضيّات، كتاب الرياضيات والأرقام",
  },
];