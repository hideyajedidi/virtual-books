// data/1ere/math1ere.ts — كتاب الرياضيات السنة الأولى

export type MathItemType = "number" | "quiz" | "shape" | "compare" | "trace";

export interface QuizOption { label: string; value: number | string; }

export interface MathItem {
    type: MathItemType;
    // number intro
    num?: number;
    word?: string;         // Arabic word
    emoji?: string;        // emoji for showing objects
    desc?: string;         // extra description
    // quiz
    question?: string;
    display?: string;      // big display text (e.g. "2 + 3 = ?")
    choices?: (number | string)[];
    answer?: number | string;
    // shape
    shapeName?: string;
    shapeEmoji?: string;
    shapeColor?: string;
    shapeDesc?: string;
    // compare
    groupA?: string; groupB?: string; prompt?: string; answerText?: string;
    // trace
    instruction?: string;
    image?: string;
}

export interface MathLesson {
    id: string;
    title: string;
    icon: string;
}

export interface MathUnit {
    id: string;
    title: string;
    emoji: string;
    color: string;
    bg: string;
    lessons: MathLesson[];
}

// ── Meta for lessons list page ─────────────────────
export const MATH_UNITS_META: MathUnit[] = [
    {
        id: "math1-u1", title: "الفترة 1", emoji: "❶", color: "#7C3AED", bg: "#F5F3FF",
        lessons: [
            { id: "math1-l1", title: "تَعْيينُ مَوْقِعِ شَيءٍ في الْفَضاءِ: أَمامَ - وَراءَ", icon: "↔️" },
            { id: "math1-l2", title: "فَوْقَ - تَحْتَ", icon: "⬆️" },
            { id: "math1-l3", title: "الْيَمينُ وَالْيَسارُ", icon: "👐" },
            { id: "math1-l4", title: "بِجانِبِ - عَلى يَمينِ - عَلى يَسارِ", icon: "🧭" },
            { id: "math1-l5", title: "داخِلَ - خارِجَ", icon: "🔵" },
            { id: "math1-l6", title: "الْخَطُّ الْمَفْتوحُ وَالْخَطُّ الْمُغْلَقُ", icon: "〰️" },
            { id: "math1-l7", title: "الْمَجْموعَةُ", icon: "🎯" },
        ]
    },
    {
        id: "math1-u2", title: "الفترة 2", emoji: "❷", color: "#DC2626", bg: "#FEF2F2",
        lessons: [
            { id: "math1-l8", title: "الْعُنْصُرُ وَمُخَطَّطُ الْمَجْموعَةِ", icon: "📊" },
            { id: "math1-l9", title: "الِانْتِماءُ وَعَدَمُ الِانْتِماءِ", icon: "✅" },
            { id: "math1-l10", title: "رَمْزُ الْمَجْموعَةِ", icon: "🏷️" },
            { id: "math1-l11", title: "التَّجْزِئَةُ", icon: "✂️" },
            { id: "math1-l12", title: "الْمَجْموعَةُ الْفارِغَةُ", icon: "⭕" },
            { id: "math1-l13", title: "مُقارَنَةُ عَنَاصِر مَجْمُوعَتَيْن", icon: "⚖️" },
            { id: "math1-l14", title: "التَّقابُلُ بَيْنَ مَجْموعَتَيْنِ", icon: "🔗" },
        ]
    },
    {
        id: "math1-u3", title: "الفترة 3", emoji: "❸", color: "#D97706", bg: "#FFFBEB",
        lessons: [
            { id: "math1-l15", title: "الأَعْدادُ 2 ، 4 ، 5", icon: "🔢" },
            { id: "math1-l16", title: "الْعَددُ 3", icon: "1️⃣" },
            { id: "math1-l17", title: "الْقِطَعُ النَّقْدِيَّةُ", icon: "💰" },
            { id: "math1-l18", title: "الْعَـددانِ 6 ، 8", icon: "6️⃣" },
            { id: "math1-l19", title: "الْعَـددانِ 7 ، 9", icon: "7️⃣" },
            { id: "math1-l20", title: "الصِّفْـرُ 0", icon: "0️⃣" },
            { id: "math1-l21", title: "الْعَـدَدُ الرُّتْبِيُّ", icon: "🥇" },
            { id: "math1-l22", title: "عَلاماتُ الْمُقارَنَة (< ، > ، =)", icon: "⚖️" },
        ]
    },
    {
        id: "math1-u4", title: "الفترة 4", emoji: "❹", color: "#059669", bg: "#ECFDF5",
        lessons: [
            { id: "math1-l23", title: "التَّجْميعُ الْمُنْتَظِمُ (1)", icon: "🔄" },
            { id: "math1-l24", title: "التَّجْميعُ الْمُنْتَظِمُ (2)", icon: "🔄" },
            { id: "math1-l25", title: "التَّجْميعُ الْعَشَرِيُّ", icon: "🔟" },
            { id: "math1-l26", title: "ِاتِّحادُ مَجْموعَتَيْنِ", icon: "🔗" },
            { id: "math1-l27", title: "مَجْموعُ عَدَدينِ (أصغر من 10)", icon: "➕" },
            { id: "math1-l28", title: "الْعَدَدُ 10", icon: "🔟" },
            { id: "math1-l29", title: "الْأَعْدادُ مِنْ 10 إِلى 19", icon: "1️⃣" },
        ]
    },
    {
        id: "math1-u5", title: "الفترة 5", emoji: "❺", color: "#2563EB", bg: "#EFF6FF",
        lessons: [
            { id: "math1-l30", title: "جداول الجمع (1)", icon: "📊" },
            { id: "math1-l31", title: "جداول الجمع (2)", icon: "📊" },
            { id: "math1-l32", title: "جدولُ بياغور لِلْجَمْعِ", icon: "📋" },
            { id: "math1-l33", title: "الْخاصِّيَّةُ التَّبْديلِيَّةُ", icon: "🔄" },
            { id: "math1-l34", title: "الْخاصِّيَّةُ التَّجْميعِيَّةُ", icon: "🔗" },
            { id: "math1-l35", title: "الْأَعْدادُ مِنْ 0 إِلى 19: قراءة وكتابة", icon: "📝" },
            { id: "math1-l36", title: "الْأَعْدادُ مِنْ 0 إِلى 19: مقارنة وترتيب", icon: "⚖️" },
            { id: "math1-l37", title: "الْأَعْدادُ مِنْ 0 إِلى 19: تفكيك وتركيب", icon: "🧩" },
        ]
    },
    {
        id: "math1-u6", title: "الفترة 6", emoji: "❻", color: "#DB2777", bg: "#FDF2F8",
        lessons: [
            { id: "math1-l38", title: "الْعُقودُ: قِراءَةٌ وَكِتابَةٌ", icon: "🔟" },
            { id: "math1-l39", title: "الْعُقودُ: تَفْكيكاً وَتَرْكيباً", icon: "🧩" },
            { id: "math1-l40", title: "الْقِطَعُ النَّقْدِيَّةُ اْلمُتداوَلَةُ", icon: "💰" },
            { id: "math1-l41", title: "الْعُقودُ: مُقارَنَةً وَتَرْتيباً", icon: "⚖️" },
            { id: "math1-l42", title: "الْأَعْدادُ مِنْ 10 إِلى 99", icon: "📝" },
            { id: "math1-l43", title: "الْجَمْع دُونَ اِحْتِفاظ", icon: "➕" },
            { id: "math1-l44", title: "الْأَعْدادُ مِنْ 0 إِلى 99: مقارنة وترتيب", icon: "⚖️" },
        ]
    },
];

// ── Full lesson content ────────────────────────────
// Note: We use the same content structure, but update keys to match math1-lX format
export const MATH_LESSONS: Record<string, MathItem[]> = {
    "math1-l1": [
        { type: "compare", groupA: "🍎🍎🍎", groupB: "🍊🍊", prompt: "أَيُّهُمَا أَكْثَرُ؟", answerText: "الْمَجْموعَةُ الْأُولَى أَكْثَر (3 > 2)" },
        { type: "compare", groupA: "🐱🐱", groupB: "🐶🐶🐶🐶", prompt: "أَيُّهُمَا أَقَلُّ؟", answerText: "الْمَجْموعَةُ الْأُولَى أَقَلّ (2 < 4)" },
        { type: "quiz", question: "كَمْ عَدَد 🍎🍎🍎؟", choices: [2, 3, 4], answer: 3 },
    ],
    // ... Additional lessons are fetched from DB in recent app versions
};
