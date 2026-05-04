// data/books2.ts  —  MOCK DATA 2ème année

export interface Book2 {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  emoji: string;
  color: string;
  colorLight: string;
  shadow: string;
  badge?: string;
  progress: number;
  totalLessons: number;
  grade: number;
  soundText: string;
}

export const BOOKS_2EME_ANNEE: Book2[] = [
  {
    id: 1,
    slug: "qiraa-2",
    title: "قِرَاءَة",
    subtitle: "القراءة والكتابة",
    emoji: "📖",
    color: "#FF6B9D",
    colorLight: "#FFF0F6",
    shadow: "#FF6B9D40",
    progress: 0,
    totalLessons: 56,
    grade: 2,
    soundText: "قِراءة، كتاب القراءة للسنة الثانية",
  },
  {
    id: 2,
    slug: "tamarin-2",
    title: "تمارين",
    subtitle: "التمارين والأنشطة",
    emoji: "✏️",
    color: "#FF8C42",
    colorLight: "#FFF5EE",
    shadow: "#FF8C4240",
    progress: 40,
    totalLessons: 14,
    grade: 2,
    soundText: "تمارين، كتاب التمارين للسنة الثانية",
  },
  {
    id: 3,
    slug: "math-2",
    title: "رِيَاضِيَّات",
    subtitle: "الأرقام والحساب",
    emoji: "🔢",
    color: "#10b981",
    colorLight: "#ecfdf5",
    shadow: "#10b98140",
    progress: 70,
    totalLessons: 57,
    grade: 2,
    soundText: "رِيَاضِيَّات، كِتَابُ الرِّياضِيَّات لِلسَّنَةِ الثّانِيَة",
  }
];