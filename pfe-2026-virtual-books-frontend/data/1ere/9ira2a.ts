// data/books.ts
// Ce fichier contient déjà books.ts pour grade1
// AJOUTE ce contenu à ton books.ts existant ou remplace-le

export type ItemType = "reading" | "vocab" | "exercise" | "poem";

export interface VocabItem {
  word: string;
  img: string;
}

export interface LessonItem {
  type: ItemType;
  text?: string;
  text2?: string; // pour les poèmes (2ème hémistiche)
  img?: string;
  items?: VocabItem[]; // pour vocab
}

export interface Lesson {
  id: string;
  title: string;
  letter: string;
  image: string;
  items: LessonItem[];
}

export interface Unit {
  id: number;
  title: string;
  emoji: string;
  color: string;
  bg: string;
  lessons: Lesson[];
}

export interface Book {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  grade: number;
  cover: string;
  color: string;
  units: Unit[];
}

// ─────────────────────────────────────────────
// KITAB QIRAA 1 — 8 UNITÉS COMPLÈTES
// ─────────────────────────────────────────────
export const kitabQiraa1: Book = {
  id: "kitab-qiraa-1",
  slug: "kitab-qiraa-1",
  title: "كِتَابُ الْقِرَاءَةِ",
  subtitle: "السنة الأولى ابتدائي",
  grade: 1,
  cover: "/images/books/kitab1-cover.jpg",
  color: "#6366f1",
  units: [
    {
      id: 1,
      title: "الوحدة الأولى: أَنِيسِي فِي مَدْرَسَتِي",
      emoji: "🏫",
      color: "#6366f1",
      bg: "#eef2ff",
      lessons: [
        {
          id: "1-1",
          title: "النَّصُّ 1 – حَرْفُ الْبَاء",
          letter: "ب",
          image: "unit1_page4-5.jpg",
          items: [
            { type: "reading", text: "وَقَفَتْ رِحَابُ قُرْبَ ٱلْبَابِ وَقَالَتْ: - مَدْرَسَتُكَ جَمِيلَةٌ يَا رَبِيعُ! هَلْ تُحِبُّهَا؟" },
            { type: "reading", text: "- نَعَمْ يَا أُخْتِي. فِي مَدْرَسَتِي أَقْرَأُ وَأَكْتُبُ وَأَلْعَبُ." },
            { type: "vocab", items: [
              { word: "مِبْرَاةٌ", img: "qiraa1/sharpener.jpeg" },
              { word: "سَبُّورَةٌ", img: "qiraa1/blackboard.jpeg" },
              { word: "مَكْتَبٌ", img: "qiraa1/desk.jpeg" },
              { word: "طَبَاشِيرُ", img: "qiraa1/chalk.jpeg" },
              { word: "مِصْطَبَةٌ", img: "qiraa1/bench.jpeg" },
              { word: "حَاسُوبٌ", img: "qiraa1/computer.jpeg" },
            ]},
            { type: "exercise", text: "رِحَابُ تَرْسُمُ بَابَ ٱلْمَدْرَسَةِ.", img: "rihab.jpg" },
            { type: "exercise", text: "رَبِيعٌ يَلْعَبُ فِي ٱلسَّاحَةِ.", img: "rabii.jpg" },
          ],
        },
        {
          id: "1-2",
          title: "النَّصُّ 2 – حَرْفُ اللّام",
          letter: "ل",
          image: "unit1_page6-7.jpg",
          items: [
            { type: "reading", text: "حَيَّى ٱلتَّلَامِيذُ ٱلْعَلَمَ. اِقْتَرَبَ رَبِيعٌ مِنْ أَمِيرَةَ وَمَالِكٍ وَدَلَالَ." },
            { type: "reading", text: "سَلَّمَ عَلَيْهِمْ، وَقَالَ: مُعَلِّمَتُنَا تَنْتَظِرُنَا أَمَامَ ٱلْقِسْمِ." },
            { type: "vocab", items: [
              { word: "قَلَمٌ", img: "qiraa1/pencil.jpeg" },
              { word: "أَعْلَامٌ", img: "qiraa1/flags.jpeg" },
              { word: "طِفْلٌ", img: "qiraa1/child.jpeg" },
              { word: "أَقْلَامٌ فِي مِقْلَمَةٍ", img: "qiraa1/pens_in_pencil_case.jpeg" },
              { word: "عَلَمٌ يُرَفْرِفُ عَالِيًا", img: "qiraa1/flag_flying_high.jpeg" },
              { word: "أَطْفَالٌ حَوْلَ ٱلْعَلَمِ", img: "qiraa1/children_around_flag.jpeg" },
            ]},
            { type: "exercise", text: "أَقْلَامُ دَلَالَ فِي ٱلْمِقْلَمَةِ.", img: "dalal_pens.jpg" },
            { type: "exercise", text: "حَيَّى ٱلْأَطْفَالُ وَٱلْمُعَلِّمَةُ ٱلْعَلَمَ.", img: "saluting_flag.jpg" },
          ],
        },
        {
          id: "1-3",
          title: "النَّصُّ 3 – حَرْفُ الْمِيم",
          letter: "م",
          image: "unit1_page8-9.jpg",
          items: [
            { type: "reading", text: "اِصْطَفَّ ٱلتَّلَامِيذُ أَمَامَ ٱلْقِسْمِ. رَحَّبَ مُدِيرُ ٱلْمَدْرَسَةِ بِكُلِّ ٱلتَّلَامِيذِ." },
            { type: "reading", text: "اِبْتَسَمَ ٱلتَّلَامِيذُ وَدَخَلُوا ٱلْقِسْمَ فِي نِظَامٍ." },
            { type: "vocab", items: [
              { word: "مِحْفَظَةٌ", img: "qiraa1/pencil_case.jpeg" },
              { word: "مِمْحَاةٌ", img: "qiraa1/eraser.jpeg" },
              { word: "مِقَصٌّ", img: "qiraa1/scissors.jpeg" },
              { word: "مَعْرِضُ رُسُومٍ", img: "qiraa1/art_exhibition.jpeg" },
              { word: "مِيدَعَةٌ حَمْرَاءُ", img: "qiraa1/red_ink.jpeg" },
              { word: "مَمَرُّ ٱلْمُتَرَجِلِينَ", img: "qiraa1/crosswalk.jpeg" },
            ]},
            { type: "exercise", text: "فِي ٱلْمَدْرَسَةِ مَعْرِضُ رُسُومٍ.", img: "exhibition.jpg" },
            { type: "exercise", text: "ٱلْأَطْفَالُ قُرْبَ مَمَرِّ ٱلْمُتَرَجِلِينَ.", img: "children_crosswalk.jpg" },
          ],
        },
        {
          id: "1-4",
          title: "النَّصُّ 4 – حَرْفُ الرَّاء",
          letter: "ر",
          image: "unit1_page10-11.jpg",
          items: [
            { type: "reading", text: "أَشَارَتِ ٱلْمُعَلِّمَةُ إِلَى رَبِيعٍ، فَوَقَفَ قُرْبَ ٱلسَّبُّورَةِ وَأَنْشَدَ: - عَادَ أَبِي لِلدَّارِ." },
            { type: "reading", text: "رَدَّدَ كُلُّ ٱلتَّلَامِيذِ ٱلْأُنْشُودَةَ فِي سُرُورٍ." },
            { type: "vocab", items: [
              { word: "مِسْطَرَةٌ", img: "qiraa1/ruler.jpeg" },
              { word: "دَرَجٌ", img: "qiraa1/stairs.jpeg" },
              { word: "كُرْسِيٌّ", img: "qiraa1/chair.jpeg" },
              { word: "رِسَالَةٌ قَصِيرَةٌ", img: "qiraa1/short_letter.jpeg" },
              { word: "رِوَاقُ ٱلْمَدْرَسَةِ", img: "qiraa1/school_corridor.jpeg" },
              { word: "سَيَّارَةُ سِبَاقٍ", img: "qiraa1/racing_car.jpeg" },
            ]},
            { type: "exercise", text: "تَكْتُبُ مَرَامُ رِسَالَةً قَصِيرَةً.", img: "maram_writing.jpg" },
            { type: "exercise", text: "يَلْعَبُ رَامِي بِسَيَّارَةِ سِبَاقٍ.", img: "rami_playing.jpg" },
          ],
        },
        {
          id: "1-5",
          title: "النَّصُّ التَّأْلِيفِيّ – ب ل م ر",
          letter: "★",
          image: "unit1_page12.jpg",
          items: [
            { type: "reading", text: "رَسَمَ رَبِيعٌ سَيَّارَةَ سِبَاقٍ، وَرَسَمَ مَالِكٌ بَابَ ٱلْمَدْرَسَةِ، وَرَسَمَتْ أَمِيرَةُ عَلَمَ بِلَادِنَا يُرَفْرِفُ عَالِيًا." },
            { type: "reading", text: "قَالَ رَبِيعٌ: - مَا أَجْمَلَ رَسْمَكِ يَا أَمِيرَةُ!" },
            { type: "reading", text: "قَالَتِ ٱلْمُعَلِّمَةُ: - كُلُّ رُسُومِكُمْ جَمِيلَةٌ!" },
          ],
        },
        {
          id: "1-6",
          title: "قَصِيدَةُ مَدْرَسَتِي",
          letter: "🎵",
          image: "unit1_page13.jpg",
          items: [
            { type: "poem", text: "أُحِبُّ فِي مَدْرَسَتِي", text2: "ٱللِّقَاءَ بِٱلْأَصْحَابِ" },
            { type: "poem", text: "وَٱللَّهْوَ فِي سَاحَتِهَا", text2: "وَصُحْبَةَ ٱلْكِتَابِ" },
            { type: "poem", text: "مُنْتَظِرًا فِي لَهْفَةٍ", text2: "بَقِيَّةَ ٱلْأَحْبَابِ" },
            { type: "poem", text: "أَسْعَى بِهَا مُنْدَفِعًا", text2: "لِلْعِلْمِ وَٱلْآدَابِ" },
            { type: "poem", text: "وَفِي يَدِي مِحْفَظَتِي", text2: "كَٱلْفَارِسِ ٱلْمُهَابِ" },
          ],
        },
      ],
    },
    {
      id: 2,
      title: "الوحدة الثانية: أَنِيسِي فِي أَهْلِي",
      emoji: "🏠",
      color: "#8b5cf6",
      bg: "#f5f3ff",
      lessons: [
        {
          id: "2-1",
          title: "النَّصُّ 1 – حَرْفُ الدَّال",
          letter: "د",
          image: "unit2_page16-17.jpg",
          items: [
            { type: "reading", text: "وَقَفَ أَحْمَدُ فِي مَدْخَلِ دَارِ صَدِيقِهِ مُرَادٍ وَسَلَّمَ فِي أَدَبٍ." },
            { type: "reading", text: "قَالَتْ أُمُّ مُرَادٍ: «مَرْحَبًا بِكَ. حَدَّثَنِي عَنْكَ مُرَادٌ كَثِيرًا»" },
            { type: "vocab", items: [
              { word: "أَوْلَادٌ", img: "qiraa1/boys.jpeg" },
              { word: "دِيكٌ", img: "qiraa1/rooster.jpeg" },
              { word: "وَرْدَةٌ", img: "qiraa1/rose.jpeg" },
              { word: "دَوَّامَةٌ", img: "qiraa1/spinning_top.jpeg" },
              { word: "دِيكٌ رُومِيٌّ", img: "qiraa1/turkey_rooster.jpeg" },
              { word: "بَاقَةُ وُرُودٍ", img: "qiraa1/bouquet_of_flowers.jpeg" },
            ]},
            { type: "exercise", text: "فِي ٱلْبُسْتَانِ دِيكٌ رُومِيٌّ.", img: "garden_turkey.jpg" },
            { type: "exercise", text: "عَلَى مَكْتَبِ ٱلْمُدِيرِ بَاقَةُ وُرُودٍ.", img: "manager_desk_roses.jpg" },
          ],
        },
        {
          id: "2-2",
          title: "النَّصُّ 2 – حَرْفُ السِّين",
          letter: "س",
          image: "unit2_page18-19.jpg",
          items: [
            { type: "reading", text: "كَانَ مُرَادٌ جَالِسًا إِلَى ٱلْحَاسُوبِ. سَمِعَ أَحْمَدَ فَأَسْرَعَ إِلَيْهِ: «أَهْلًا وَسَهْلًا!»" },
            { type: "reading", text: "جَلَسَ أَحْمَدُ فِي مَكَانِ مُرَادٍ وَرَسَمَ بُسْتَانًا فَسِيحًا." },
            { type: "vocab", items: [
              { word: "فَانُوسٌ", img: "qiraa1/lantern.jpeg" },
              { word: "سِتَارٌ", img: "qiraa1/curtain.jpeg" },
              { word: "فُسْتَانٌ", img: "qiraa1/dress.jpeg" },
              { word: "بِسَاطٌ", img: "qiraa1/carpet.jpeg" },
              { word: "شَاشَةُ ٱلْحَاسُوبِ", img: "qiraa1/computer_screen.jpeg" },
              { word: "مَرْبَى أَسْمَاكٍ", img: "qiraa1/fish_tank.jpeg" },
            ]},
            { type: "exercise", text: "تَسَابَقَ سَامِي وَسَمَرُ فِي ٱلرَّسْمِ عَلَى شَاشَةِ ٱلْحَاسُوبِ.", img: "kids_computer.jpg" },
          ],
        },
        {
          id: "2-3",
          title: "النَّصُّ 3 – حَرْفُ الْكَاف",
          letter: "ك",
          image: "unit2_page20-21.jpg",
          items: [
            { type: "reading", text: "اِخْتَبَأَ أَحْمَدُ فِي رُكْنٍ مِنْ بُسْتَانِ ٱلْجَدَّةِ نَادِرَةَ. أَطَلَّ عَلَيْهِ دِيكٌ رُومِيٌّ كَبِيرٌ فَصَاحَ." },
            { type: "reading", text: "قَالَ مُرَادٌ: «خِفْتَ مِنْ دِيكِ جَدَّتِي؟ مَاذَا لَوْ رَأَيْتَ كَلْبَهَا؟!»" },
            { type: "vocab", items: [
              { word: "كُرَّاسٌ", img: "qiraa1/notebook.jpeg" },
              { word: "شُبَّاكٌ", img: "qiraa1/window.jpeg" },
              { word: "أَرِيكَةٌ", img: "qiraa1/sofa.jpeg" },
              { word: "كِتَابُ ٱلْقِرَاءَةِ", img: "qiraa1/reading_book.jpeg" },
              { word: "شُبَّاكٌ مَفْتُوحٌ", img: "qiraa1/open_window.jpeg" },
              { word: "حِكَايَاتٌ عَجِيبَةٌ", img: "qiraa1/amazing_stories.jpeg" },
            ]},
            { type: "exercise", text: "كُلَّ مَسَاءٍ تَجْلِسُ أُمُّ مُرَادٍ عَلَى أَرِيكَةٍ وَتَقْرَأُ حِكَايَاتٍ.", img: "mom_reading.jpg" },
          ],
        },
        {
          id: "2-4",
          title: "النَّصُّ 4 – حَرْفُ النُّون",
          letter: "ن",
          image: "unit2_page22-23.jpg",
          items: [
            { type: "reading", text: "نَظَرَ أَحْمَدُ إِلَى فِنَاءِ مَنْزِلِ ٱلْجَدَّةِ نَادِرَةَ بِإِعْجَابٍ." },
            { type: "reading", text: "ٱلْفِنَاءُ كَبِيرٌ، فِي وَسَطِهِ شَجَرَةُ لَيْمُونٍ، وَفِي كُلِّ رُكْنٍ شُجَيْرَةُ وَرْدٍ." },
            { type: "vocab", items: [
              { word: "أَسْنَانٌ", img: "qiraa1/teeth.jpeg" },
              { word: "صَابُونٌ", img: "qiraa1/soap.jpeg" },
              { word: "حَنَفِيَّةٌ", img: "qiraa1/faucet.jpeg" },
              { word: "مَنْزِلٌ", img: "qiraa1/house.jpeg" },
              { word: "نَافُورَةٌ مِنَ ٱلْمَرْمَرِ", img: "qiraa1/marble_fountain.jpeg" },
              { word: "قِنْدِيلٌ مُعَلَّقٌ", img: "qiraa1/hanging_lantern.jpeg" },
            ]},
            { type: "exercise", text: "مَنْزِلُ جَدَّتِي عَتِيقٌ: فِي وَسَطِ ٱلْفِنَاءِ نَافُورَةٌ مِنَ ٱلْمَرْمَرِ.", img: "old_house_courtyard.jpg" },
          ],
        },
        {
          id: "2-5",
          title: "النَّصُّ التَّأْلِيفِيّ – د س ك ن",
          letter: "★",
          image: "unit2_page24.jpg",
          items: [
            { type: "reading", text: "فِي ٱلْمَسَاءِ وَدَّعَ أَحْمَدُ صَدِيقَهُ وَقَالَ: شُكْرًا عَلَى حُسْنِ ٱسْتِقْبَالِكُمْ، لَنْ أَنْسَى هَذَا ٱلْيَوْمَ!" },
            { type: "reading", text: "رَدَّ مُرَادٌ مُبْتَسِمًا: وَلَنْ تَنْسَى صَدِيقَنَا ٱلدِّيكَ ٱلرُّومِيَّ!" },
          ],
        },
        {
          id: "2-6",
          title: "قَصِيدَةُ يَا أَبِي",
          letter: "🎵",
          image: "unit2_page25.jpg",
          items: [
            { type: "poem", text: "يَا أَبِي حُلْوَ ٱلْمُحَيَّا", text2: "ضُمَّنِي ضَمًّا قَوِيَّا" },
            { type: "poem", text: "ضُمَّنِي مَازِلْتُ طِفْلًا", text2: "يَا أَبِي وَٱهْمِسْ بُنَيَّا" },
            { type: "poem", text: "أَنْتَ كَفٌّ مِنْ عَبِيرٍ", text2: "تَمْسَحُ ٱلْجُرْحَ ٱلطَّرِيَّا" },
            { type: "poem", text: "يَا أَبِي قَدْ صُغْتُ حُبِّي", text2: "لَكَ لَحْنًا عَرَبِيَّا" },
          ],
        },
      ],
    },
    {
      id: 3,
      title: "الوحدة الثالثة: أَنِيسِي فِي صِحَّتِي وَسَلَامَتِي",
      emoji: "🌿",
      color: "#10b981",
      bg: "#ecfdf5",
      lessons: [
        {
          id: "3-1", title: "النَّصُّ 1 – حَرْفُ الْفَاء", letter: "ف", image: "unit3_page28-29.jpg",
          items: [
            { type: "reading", text: "أَفَاقَتْ فِرْدَوْسُ بَاكِرًا. غَسَلَتْ وَجْهَهَا وَأَطْرَافَهَا بِٱلْمَاءِ وَٱلصَّابُونِ." },
            { type: "reading", text: "تَنَاوَلَتْ فِرْدَوْسُ فَطُورَ ٱلصَّبَاحِ وَنَظَّفَتْ أَسْنَانَهَا." },
            { type: "vocab", items: [
              { word: "قُفَّةٌ", img: "qiraa1/basket.jpeg" }, { word: "قُفَّازَانِ", img: "qiraa1/gloves.jpeg" },
              { word: "فَطُورٌ صِحِّيٌّ", img: "qiraa1/healthy_breakfast.jpeg" }, { word: "فُرْشَاةٌ وَمَعْجُونٌ", img: "qiraa1/brush_and_toothpaste.jpeg" },
              { word: "فِنْجَانُ حَلِيبٍ", img: "qiraa1/milk_cup.webp" }, { word: "مِنْشَفَةٌ نَظِيفَةٌ", img: "qiraa1/clean_towel.jpeg" },
            ]},
            { type: "exercise", text: "نَظَّفَ فَارِسٌ أَسْنَانَهُ بِٱلْفُرْشَاةِ وَٱلْمَعْجُونِ.", img: "brushing_teeth.jpg" },
          ],
        },
        {
          id: "3-2", title: "النَّصُّ 2 – حَرْفُ التَّاء", letter: "ت", image: "unit3_page30-31.jpg",
          items: [
            { type: "reading", text: "- هَلْ رَتَّبْتَ غُرْفَتَكَ يَا حَاتِمُ؟ - كُلُّ أَدَوَاتِي فِي ٱلْمِحْفَظَةِ، حَتَّى ٱلْمِبْرَاةُ!" },
            { type: "reading", text: "- أَحْسَنْتَ! لَقَدْ رَصَّفْتُ ٱلْكُتُبَ عَلَى ٱلرَّفِّ وَمَسَحْتُ مَكْتَبِي." },
            { type: "vocab", items: [
              { word: "تُفَّاحٌ", img: "qiraa1/apple.jpeg" }, { word: "طَاوِلَةٌ", img: "qiraa1/table.jpeg" },
              { word: "شَوْكَةٌ", img: "qiraa1/thorn.jpeg" }, { word: "تُوتٌ", img: "qiraa1/berries.jpeg" },
              { word: "خِزَانَةٌ", img: "qiraa1/cupboard.jpeg" }, { word: "مَائِدَةُ ٱلطَّعَامِ", img: "qiraa1/dining_table.jpeg" },
            ]},
            { type: "exercise", text: "رَتَّبَتْ تَسْنِيمُ غُرْفَتَهَا وَرَصَّفَتْ أَدَوَاتِهَا عَلَى ٱلطَّاوِلَةِ.", img: "room_organized.jpg" },
          ],
        },
        {
          id: "3-3", title: "النَّصُّ 3 – حَرْفُ الْقَاف", letter: "ق", image: "unit3_page32-33.jpg",
          items: [
            { type: "reading", text: "وَقَفَتِ ٱلْمُمَرِّضَةُ فِي ٱلرِّوَاقِ، فَرَأَتْ طَارِقًا يَلُمُّ ٱلْأَوْرَاقَ." },
            { type: "reading", text: "قَالَتْ: هَذِهِ مَدْرَسَةٌ تَرُوقُ ٱلزَّائِرَ." },
            { type: "vocab", items: [
              { word: "رِوَاقٌ", img: "qiraa1/corridor.jpeg" }, { word: "مِعْزَقَةٌ", img: "qiraa1/pitchfork.jpeg" },
              { word: "نَقَّالَةٌ", img: "qiraa1/crayon.jpeg" }, { word: "لَوْحَةٌ رَقْمِيَّةٌ", img: "qiraa1/digital_board.jpeg" },
              { word: "قَاعَةُ تَدْرِيسٍ", img: "qiraa1/classroom.jpeg" }, { word: "مِقَصُّ تَقْلِيمٍ", img: "qiraa1/trimming_scissors.jpeg" },
            ]},
            { type: "exercise", text: "فِي قَاعَةِ ٱلتَّدْرِيسِ لَوْحَةٌ رَقْمِيَّةٌ وَمَقَاعِدُ مُرِيحَةٌ.", img: "digital_classroom.jpg" },
          ],
        },
        {
          id: "3-4", title: "النَّصُّ 4 – حَرْفُ الْحَاء", letter: "ح", image: "unit3_page34-35.jpg",
          items: [
            { type: "reading", text: "فَتَحَتِ ٱلْمُمَرِّضَةُ حَقِيبَتَهَا وَقَالَتْ: «ٱلْيَوْمَ مَوْعِدُ ٱلتَّلْقِيحِ»." },
            { type: "reading", text: "قَالَتِ ٱلْمُمَرِّضَةُ: «أَحْسَنْتُمْ! ٱلتَّلْقِيحُ يَحْمِيكُمْ»" },
            { type: "vocab", items: [
              { word: "جُرْحٌ", img: "qiraa1/wound.jpeg" }, { word: "مِحْرَارٌ", img: "qiraa1/thermometer.jpeg" },
              { word: "فَحْصٌ طِبِّيٌّ", img: "qiraa1/medical_exam.jpeg" }, { word: "قُطْنٌ صِحِّيٌّ", img: "qiraa1/cotton_ball.jpeg" },
              { word: "أُنْبُوبُ تَحَالِيلَ", img: "qiraa1/test_tube.webp" }, { word: "حِزَامُ ٱلْأَمَانِ", img: "qiraa1/seatbelt.jpeg" },
            ]},
            { type: "exercise", text: "مَاذَا فِي حَقِيبَةِ ٱلْمُمَرِّضَةِ؟ مِحْرَارٌ وَقُطْنٌ وَحُقْنَةٌ.", img: "nurse_bag.jpg" },
          ],
        },
        {
          id: "3-5", title: "النَّصُّ التَّأْلِيفِيّ – ف ت ق ح", letter: "★", image: "unit3_page36.jpg",
          items: [
            { type: "reading", text: "حَرَّكَتْ فِرْدَوْسُ أَنَامِلَهَا عَلَى شَاشَةِ لَوْحَتِهَا ٱلرَّقْمِيَّةِ فِي سُرُورٍ." },
          ],
        },
        {
          id: "3-6", title: "قَصِيدَةُ الطِّفْلُ وَٱلْمِرْآةُ", letter: "🎵", image: "unit3_page37.jpg",
          items: [
            { type: "poem", text: "قَالَتْ لِيَ ٱلْمِرْآةْ", text2: "مَا أَجْمَلَ ٱلْحَيَاةْ" },
            { type: "poem", text: "جَمَالُهَا نَظَافَةْ", text2: "وَحُسْنُهَا لَطَافَةْ" },
            { type: "poem", text: "فَكُنْ نَظِيفًا دَائِمًا", text2: "وَٱلْقَ ٱلرِّفَاقَ بَاسِمًا" },
            { type: "poem", text: "نَظَافَةُ ٱلْأَبْدَانِ", text2: "مِنْ صِحَّةِ ٱلْإِيمَانِ" },
          ],
        },
      ],
    },
    {
      id: 4,
      title: "الوحدة الرابعة: أَنِيسِي فِي فَصْلِ الشِّتَاءِ",
      emoji: "❄️",
      color: "#0ea5e9",
      bg: "#f0f9ff",
      lessons: [
        {
          id: "4-1", title: "النَّصُّ – الْهَمْزَةُ", letter: "ء", image: "unit4_page40.jpg",
          items: [
            { type: "reading", text: "أُمِّي! ٱلْمَطَرُ يَهْطِلُ! كَيْفَ أَذْهَبُ إِلَى ٱلْمَدْرَسَةِ ٱلْآنَ؟" },
            { type: "reading", text: "ٱلْبَسِي مِعْطَفَكِ يَا سَنَاءُ. سَيَكُفُّ ٱلْمَطَرُ بَعْدَ دَقَائِقَ." },
            { type: "vocab", items: [
              { word: "نَوْءٌ", img: "rainy_season.jpg" }, { word: "بِئْرٌ", img: "well.jpg" },
              { word: "مِدْفَأَةٌ", img: "fireplace.jpg" }, { word: "عَبَاءَةٌ مِنَ ٱلصُّوفِ", img: "wool_cloak.jpg" },
              { word: "حِذَاءٌ مَطَّاطِيٌّ", img: "rubber_boots.jpg" }, { word: "أَشْجَارُ بُرْتُقَالٍ", img: "orange_trees.jpg" },
            ]},
            { type: "exercise", text: "نَزَعَ جَدِّي عَبَاءَةَ ٱلصُّوفِ وَجَلَسَ قُرْبَ ٱلْمِدْفَأَةِ.", img: "grandfather_fireplace.jpg" },
          ],
        },
        {
          id: "4-2", title: "النَّصُّ – حَرْفُ الطَّاء", letter: "ط", image: "unit4_page42.jpg",
          items: [
            { type: "reading", text: "ٱلْأَطْفَالُ فِي ٱلطَّرِيقِ إِلَى ٱلْمَدْرَسَةِ يُغَالِبُونَ ٱلرِّيحَ." },
            { type: "exercise", text: "رَأَى ٱلطِّفْلَانِ قُطَيْطَاتٍ مُبَلَّلَةً تَئِنُّ.", img: "children_umbrella.jpg" },
          ],
        },
        {
          id: "4-3", title: "النَّصُّ 3 – حَرْفُ الزَّاي", letter: "ز", image: "unit4_page44-45.jpg",
          items: [
            { type: "reading", text: "زَارَ ٱلْأَطْفَالُ ضَيْعَةَ ٱلْعَمِّ حَمْزَةَ." },
            { type: "reading", text: "مَأْمَأَتِ ٱلْعَنْزَةُ فَضَحِكَ ٱلْأَطْفَالُ." },
            { type: "vocab", items: [
              { word: "حَلَازِينُ", img: "snails.jpg" }, { word: "زَوْبَعَةٌ", img: "whirlwind.jpg" },
              { word: "جَزَرٌ", img: "carrots.jpg" }, { word: "زَرِيبَةُ ٱلْأَغْنَامِ", img: "sheep_pen.jpg" },
              { word: "مَزْرَعَةٌ خُضْرٌ", img: "vegetable_farm.jpg" }, { word: "زَرَابِيُّ مُزَرْكَشَةٌ", img: "decorated_carpets.jpg" },
            ]},
            { type: "exercise", text: "هَيَّا كُلُوهَا بِزَيْتِ ٱلزَّيْتُونِ ٱلْبِكْرِ. هَنِيئًا لَكُمْ.", img: "faiza_bread.jpg" },
          ],
        },
        {
          id: "4-4", title: "النَّصُّ 4 – حَرْفُ الْوَاو", letter: "و", image: "unit4_page46-47.jpg",
          items: [
            { type: "reading", text: "فِي إِحْدَى لَيَالِي ٱلشِّتَاءِ، تَحَلَّقَ ٱلْأَطْفَالُ حَوْلَ ٱلْجَدَّةِ." },
            { type: "reading", text: "بَدَأَتِ ٱلْجَدَّةُ سَلْوَى تَرْوِي لَهُمْ حِكَايَةَ ٱلطَّاوُوسِ ٱلْمُتَكَبِّرِ." },
            { type: "vocab", items: [
              { word: "وِسَادَةٌ", img: "pillow.jpg" }, { word: "جَوَارِبُ", img: "socks.jpg" },
              { word: "مَوْقِدٌ", img: "heater.jpg" }, { word: "وِشَاحٌ صُوفِيٌّ", img: "wool_scarf.jpg" },
              { word: "جَمْرٌ مُتَوَهِّجٌ", img: "glowing_coals.jpg" }, { word: "مِعْطَفٌ مِنَ ٱلْفَرْوِ", img: "fur_coat.jpg" },
            ]},
            { type: "exercise", text: "اِلْتَفَّتْ سُوسَنُ بِوِشَاحِ جَدَّتِهَا ٱلصُّوفِيِّ.", img: "soussan_story.jpg" },
          ],
        },
        {
          id: "4-5", title: "نَشِيدُ ٱلْمَطَرِ", letter: "🎵", image: "unit4_page48-49.jpg",
          items: [
            { type: "poem", text: "يَأْتِي ٱلْمَطَرْ", text2: "وَيَنْهَمِرْ" },
            { type: "poem", text: "عَلَى ٱلْبِحَارِ", text2: "وَٱلْجُزُرْ" },
            { type: "poem", text: "فَٱلْعُشْبُ مِنْهُ يَزْدَهِرْ", text2: "وَٱلطَّيْرُ يَزْهُو وَٱلشَّجَرُ" },
          ],
        },
      ],
    },
    {
      id: 5,
      title: "الوحدة الخامسة: أَنِيسِي فِي عَالَمِ الْمِهَنِ",
      emoji: "🔨",
      color: "#f59e0b",
      bg: "#fffbeb",
      lessons: [
        {
          id: "5-1", title: "النَّصُّ 1 – حَرْفُ الْجِيم", letter: "ج", image: "unit5_page52-53.jpg",
          items: [
            { type: "reading", text: "هَذَا نَادِي ٱلنِّجَارَةِ يَا جَدِّي، وَأَنَا أَتَدَرَّبُ فِيهِ مَعَ أَصْحَابِي." },
            { type: "reading", text: "لَقَدْ صَنَعْنَا رُفُوفًا لِمَكْتَبَةِ قِسْمِنَا." },
            { type: "vocab", items: [
              { word: "آجُرٌّ", img: "bricks.jpg" }, { word: "جِرَابٌ", img: "bag.jpg" },
              { word: "سَرْجٌ", img: "saddle.jpg" }, { word: "حِجَارَةٌ مَنْقُوشَةٌ", img: "engraved_stone.jpg" },
              { word: "مِنْجَرٌ آلِيٌّ", img: "electric_plane.jpg" }, { word: "مِنْسَجٌ خَشَبِيٌّ", img: "wooden_loom.jpg" },
            ]},
            { type: "exercise", text: "جَمَعَ نَجِيبٌ أَجْرَّاتٍ وَبَنَى جِدَارًا صَغِيرًا.", img: "najib_wall.jpg" },
          ],
        },
        {
          id: "5-2", title: "النَّصُّ 2 – حَرْفُ الشِّين", letter: "ش", image: "unit5_page54.jpg",
          items: [
            { type: "reading", text: "وَصَلَ شُكْرِي إِلَى دُكَّانٍ عَلَى بَابِهِ أَطْبَاقٌ مَنْقُوشَةٌ." },
            { type: "reading", text: "إِنَّهُ نَقَّاشٌ. أَتُحِبُّ أَنْ يُعَلِّمَكَ ٱلنَّقْشَ؟" },
            { type: "vocab", items: [
              { word: "طَرْبُوشٌ", img: "tarbush.jpg" }, { word: "شَاشِيَّةٌ", img: "chechia.jpg" },
              { word: "مِنْقَاشٌ", img: "chisel.jpg" }, { word: "مُكَعَّبَاتُ ٱلشَّمْعِ", img: "wax_cubes.jpg" },
              { word: "شَمْعَدَانٌ فِضِّيٌّ", img: "silver_candlestick.jpg" }, { word: "مَنْقُوشٌ", img: "engraved.jpg" },
            ]},
            { type: "exercise", text: "نَقَشَ شُكْرِي عَلَى مُكَعَّبَاتِ ٱلشَّمْعِ فَرَاشَاتٍ.", img: "chokri_engraving.jpg" },
          ],
        },
        {
          id: "5-3", title: "النَّصُّ 3 – حَرْفُ الْعَيْن", letter: "ع", image: "unit5_page50.jpg",
          items: [
            { type: "reading", text: "رَافَقْنَا مُعَلِّمَتَنَا إِلَى ٱلْمَخْبَزَةِ. رَحَّبَ بِنَا ٱلْخَبَّازُ." },
            { type: "reading", text: "صَنَعَ ٱلْخَبَّازُ عِدَّةَ أَنْوَاعٍ مِنَ ٱلْخُبْزِ." },
            { type: "vocab", items: [
              { word: "قَوْقَعَةٌ", img: "qiraa1/shell.webp" }, { word: "قُصْعَةٌ", img: "qiraa1/bowl.jpeg" },
              { word: "نَعْنَاعٌ", img: "qiraa1/mint.jpeg" }, { word: "مِعْجَنٌ آلِيٌّ", img: "qiraa1/electric_mixer.jpeg" },
              { word: "سُكَّرٌ مُعَطَّرٌ", img: "qiraa1/perfumed_sugar.jpeg" },
            ]},
            { type: "exercise", text: "أَعْجِنُ خَلِيطَ ٱلدَّقِيقِ وَٱلزِّيتِ وَٱلسُّكَّرِ وَٱلْبَيْضِ.", img: "cake_recipe.jpg" },
          ],
        },
        {
          id: "5-4", title: "النَّصُّ 4 – حَرْفُ الْخَاء", letter: "خ", image: "unit5_page52.jpg",
          items: [
            { type: "reading", text: "دَخَلَتْ خُلُودُ مَعْمَلَ ٱلْعَمِّ مُخْتَارٍ. وَقَفَتْ قُرْبَ خَزَّافٍ يَصْنَعُ خَابِيَةً." },
            { type: "reading", text: "خَدِيجَةُ هِيَ ٱلَّتِي تُزَخْرِفُهَا بِأَشْكَالٍ وَأَلْوَانٍ مُخْتَلِفَةٍ." },
            { type: "vocab", items: [
              { word: "خَابِيَةٌ", img: "qiraa1/jar.jpeg" }, { word: "خَرَزَاتٌ", img: "qiraa1/beads.jpeg" },
              { word: "خَلْخَالٌ", img: "qiraa1/anklet.jpeg" }, { word: "زُجَاجٌ مَنْفُوخٌ", img: "qiraa1/blown_glass.jpeg" },
              { word: "سَعَفُ ٱلنَّخِيلِ", img: "qiraa1/palm_leaves.jpeg" }, { word: "خُيُوطٌ صُوفِيَّةٌ", img: "qiraa1/wool_threads.jpeg" },
            ]},
            { type: "exercise", text: "زَخْرَفَتْهُ بِخَرَزَاتٍ مُخْتَلِفَةِ ٱلْأَلْوَانِ. فَهَلْ أَعْجَبَكِ؟", img: "hloud_doll.jpg" },
          ],
        },
        {
          id: "5-5", title: "نَشِيدُ الْمِهَنِ", letter: "🎵", image: "unit5_page60-61.jpg",
          items: [
            { type: "poem", text: "ٱلنَّجَّارُ: مِهْنَتِي خَيْرُ ٱلْمِهَنْ", text2: "وَبِهَا يَرْقَى ٱلْوَطَنْ" },
            { type: "poem", text: "ٱلْمُمَرِّضَةُ: أُخَفِّفُ ٱلْكُرُوبَ", text2: "وَأُطْرِدُ ٱلْهُمُومَا" },
            { type: "poem", text: "ٱلْحَدَّادُ: أَنَا أَبُو ٱلسِّنْدَانِ", text2: "مُرَوِّضُ ٱلْقُضْبَانِ" },
          ],
        },
      ],
    },
    {
      id: 6,
      title: "الوحدة السادسة: أَنِيسِي فِي فَصْلِ الرَّبِيعِ",
      emoji: "🌸",
      color: "#ec4899",
      bg: "#fdf2f8",
      lessons: [
        {
          id: "6-1", title: "النَّصُّ 1 – حَرْفُ الصَّاد", letter: "ص", image: "unit6_page62.jpg",
          items: [
            { type: "reading", text: "ٱلْفَصْلُ رَبِيعٌ وَٱلسَّمَاءُ صَافِيَةٌ. وَضَعَ صَابِرٌ قَفَصًا عَلَى غُصْنِ شَجَرَةٍ." },
            { type: "reading", text: "«عَجَبًا! ٱلْعَصَافِيرُ تَرْقُصُ حَوْلَ ٱلْقَفَصِ وَلَا تَدْخُلُهُ!»" },
            { type: "vocab", items: [
              { word: "صَبَّارٌ", img: "qiraa1/cactus.jpeg" }, { word: "صَنَوْبَرٌ", img: "qiraa1/pine_cone.jpeg" },
              { word: "قَصَبَةُ صَيْدٍ", img: "qiraa1/hunting_reed.jpeg" }, { word: "عَسَلٌ مُصَفًّى", img: "qiraa1/filtered_honey.jpeg" },
              { word: "عَصِيرُ إِجَّاصٍ", img: "qiraa1/pear_juice.jpeg" }, { word: "أَصِيصٌ", img: "flower_pot.jpg" },
            ]},
            { type: "exercise", text: "ٱلْعَصَافِيرُ تُحِبُّ أَنْ تَعِيشَ حُرَّةً طَلِيقَةً.", img: "sparrows_window.jpg" },
          ],
        },
        {
          id: "6-2", title: "النَّصُّ 2 – حَرْفُ الْيَاء", letter: "ي", image: "unit6_page64.jpg",
          items: [
            { type: "reading", text: "تَعَالَيْ يَا مَرْيَمُ. ٱلْيَوْمَ نَشْرَعُ فِي جَنْيِ زَهْرِ ٱللَّيْمُونِ." },
            { type: "reading", text: "أُتْرُكِي ٱلنَّحْلَ يَجْمَعْ رَحِيقَ ٱلزَّهْرِ لِيَصْنَعَ لَنَا عَسَلًا لَذِيذًا." },
            { type: "vocab", items: [
              { word: "عَيْنٌ", img: "qiraa1/eye.webp" }, { word: "طُيُورٌ", img: "qiraa1/birds.webp" },
              { word: "يَعْسُوبٌ", img: "qiraa1/drone_bee.jpeg" }, { word: "يَنْبُوعٌ", img: "qiraa1/spring.jpeg" },
              { word: "يَمَامَةٌ", img: "qiraa1/pigeon.jpeg" }, { word: "طَوْقُ يَاسَمِينٍ", img: "qiraa1/jasmine_necklace.jpeg" },
            ]},
            { type: "exercise", text: "اِبْتَعِدْ عَنِ ٱلنَّحْلِ. إِنَّهُ لَيْسَ كَٱلْفَرَاشَاتِ!", img: "youssef_butterflies.jpg" },
          ],
        },
        {
          id: "6-3", title: "النَّصُّ 3 – حَرْفُ الضَّاد", letter: "ض", image: "unit6_page66.jpg",
          items: [
            { type: "reading", text: "اِنْتَشَرَ ٱلْأَطْفَالُ فِي ٱلْمَرْعَى ٱلْأَخْضَرِ وَرَكَضُوا مَعَ ٱلْخِرْفَانِ ٱلْبَيْضَاءِ." },
            { type: "reading", text: "قَالَ رِيَاضٌ: «هَيَّا نَلْعَبِ ٱلْغُمَيْضَى!»" },
            { type: "vocab", items: [
              { word: "ضَفِيرَةٌ", img: "qiraa1/braid.jpeg" }, { word: "ضِفْدَعٌ", img: "qiraa1/frog.jpeg" },
              { word: "ضَبُعٌ", img: "qiraa1/hyena.jpeg" }, { word: "كُرَةُ ٱلْمِضْرَبِ", img: "qiraa1/racket_ball.jpeg" },
              { word: "أُقْحُوَانٌ أَبْيَضُ", img: "qiraa1/white_chamomile.jpeg" }, { word: "مَرْبَضُ ٱلْخَيْلِ", img: "qiraa1/horse_track.jpeg" },
            ]},
            { type: "exercise", text: "قَبَضَتْ رَاضِيَةُ عَلَى رِيَاضٍ وَقَالَتْ: «ٱلْآنَ جَاءَ دَوْرُكَ».", img: "children_hide_seek.jpg" },
          ],
        },
        {
          id: "6-4", title: "النَّصُّ 4 – حَرْفُ الْغَيْن", letter: "غ", image: "unit6_page68.jpg",
          items: [
            { type: "reading", text: "أَيْنَ تَقْضِينَ وَقْتَ ٱلْفَرَاغِ يَا غَادَةُ؟" },
            { type: "reading", text: "أَلْعَبُ ٱلْغُمَيْضَى كُلَّ مَسَاءٍ فِي سَاحَةِ ٱلْحَيِّ مَعَ أَصْدِقَائِي." },
            { type: "vocab", items: [
              { word: "غُرَابٌ", img: "qiraa1/crow.jpeg" }, { word: "غَدِيرٌ", img: "qiraa1/stream.jpeg" },
              { word: "غَنَمٌ", img: "qiraa1/sheep.jpeg" }, { word: "غِلَالُ ٱلرَّبِيعِ", img: "qiraa1/spring_fruits.jpeg" },
              { word: "رِيَاضَةُ ٱلْقَوْسِ", img: "qiraa1/archery_sport.jpeg" }, { word: "غَيْمَةٌ", img: "qiraa1/cloud.jpeg" },
            ]},
            { type: "exercise", text: "إِنَّهَا قِصَّةُ ٱلْغُرَابَيْنِ وَٱلْعَيْلَمِ.", img: "biligh_drawing.jpg" },
          ],
        },
        {
          id: "6-5", title: "قَصِيدَةُ الرَّبِيعِ", letter: "🎵", image: "unit6_page70-71.jpg",
          items: [
            { type: "poem", text: "أَطَلَّ ٱلرَّبِيعُ ٱلْجَمِيلُ", text2: "وَحَلَّ وَفَضْلُ ٱلشِّتَاءِ مَضَى" },
            { type: "poem", text: "فَهَذِهِ ٱلطَّبِيعَةُ", text2: "عَرُوسٌ تَمِيسُ بِأَبْهَى ٱلْحُلَلْ" },
            { type: "poem", text: "صَفَا ٱلْجَوُّ وَٱلشَّمْسُ قَدْ أَشْرَقَتْ", text2: "وَطَابَ ٱلْهَوَاءُ بِهِ وَٱعْتَدَلْ" },
            { type: "poem", text: "فَهَيَّا إِلَى ٱلْحَقْلِ فِي نُزْهَةٍ", text2: "تُزِيلُ ٱلْعَنَاءَ وَتَشْفِي ٱلْعِلَلْ" },
          ],
        },
      ],
    },
    {
      id: 7,
      title: "الوحدة السابعة: أَنِيسِي فِي عَالَمِ الْحَيَوَانَاتِ",
      emoji: "🦁",
      color: "#f97316",
      bg: "#fff7ed",
      lessons: [
        {
          id: "7-1", title: "النَّصُّ 1 – حَرْفُ الثَّاء", letter: "ث", image: "unit7_page72.jpg",
          items: [
            { type: "reading", text: "تَنَكَّرَتْ تُرَايَا فِي هَيْئَةِ تِغْلَبٍ، وَوَثَبَتْ أَمَامَ غُرْفَةِ أَخِيهَا ثَامِرٍ." },
            { type: "reading", text: "رَدَّتِ ٱلْأُمُّ: لَا تَخَافِي! ثَامِرٌ يُعِدُّ تَمْثِيلِيَّةً مَعَ صَدِيقِهِ غَيْثٍ." },
            { type: "vocab", items: [
              { word: "ثُعْبَانٌ", img: "qiraa1/snake.jpeg" }, { word: "لُبْنَةٌ", img: "cheese.jpg" },
              { word: "عُثَّةٌ", img: "qiraa1/moth.jpeg" }, { word: "ثَلَاثُ دَجَاجَاتٍ", img: "qiraa1/three_chickens.webp" },
              { word: "مِنْثَارٌ", img: "feeder.jpg" }, { word: "عُشٌّ", img: "nest.jpg" },
            ]},
            { type: "exercise", text: "لِبُثَيْنَةَ ثَلَاثُ دَجَاجَاتٍ. تَعْتَنِي بِهَا كُلَّ يَوْمٍ.", img: "bouthayna_hens.jpg" },
          ],
        },
        {
          id: "7-2", title: "النَّصُّ 2 – حَرْفُ الظَّاء", letter: "ظ", image: "unit7_page74.jpg",
          items: [
            { type: "reading", text: "وَضَعَ حَافِظُ مِظَلَّةً فَوْقَ رَأْسِهِ وَخَرَجَ يَبْحَثُ عَنْ قِطَّتِهِ." },
            { type: "reading", text: "ظَلَّ يُنَادِي إِلَى أَنْ ظَهَرَتْ مُمْسِكَةً بِفَمِهَا قُطَيْطًا." },
            { type: "vocab", items: [
              { word: "ظُلَّةٌ", img: "qiraa1/shadow.webp" }, { word: "ظَرْفٌ", img: "qiraa1/envelope.webp" },
              { word: "عِظَامٌ", img: "qiraa1/bones.jpeg" }, { word: "ظَبْيٌ", img: "qiraa1/gazelle.jpeg" },
              { word: "ظِلْفٌ", img: "qiraa1/hoof.jpeg" }, { word: "ظِلٌّ", img: "shadow.jpg" },
            ]},
            { type: "exercise", text: "ظَهَرَتْ عَلَى ٱلْحَائِطِ ظِلَالُ حَيَوَانَاتٍ.", img: "zafir_shadows.jpg" },
          ],
        },
        {
          id: "7-3", title: "النَّصُّ 3 – حَرْفُ الذَّال", letter: "ذ", image: "unit7_page76.jpg",
          items: [
            { type: "reading", text: "بَحَثَ ٱلذِّئْبُ عَنْ غِذَاءٍ فِي ٱلْغَابَةِ، فَمَا وَجَدَ شَيْئًا." },
            { type: "reading", text: "تَوَجَّهَ إِلَى ضَيْعَةٍ يُمَنِّي نَفْسَهُ بِطَعَامٍ لَذِيذٍ." },
            { type: "vocab", items: [
              { word: "قُنْقُدٌ", img: "qiraa1/hedgehog.jpeg" }, { word: "ذَيْلٌ", img: "qiraa1/tail.jpeg" },
              { word: "ذُبَابَةٌ", img: "qiraa1/fly.webp" }, { word: "مِذْيَاعٌ", img: "qiraa1/radio.webp" },
              { word: "ذَرَّةٌ", img: "qiraa1/grain.webp" },
            ]},
            { type: "exercise", text: "طَارَدَتْ ذِكْرَى ٱلذُّبَابَةَ بِٱلْمِنْدِيلِ.", img: "dhikra_fly.jpg" },
          ],
        },
        {
          id: "7-4", title: "النَّصُّ 4 – حَرْفُ الْهَاء", letter: "ه", image: "unit7_page78.jpg",
          items: [
            { type: "reading", text: "جَلَسْتُ بِجَانِبِ هَالَةَ قَرِيبًا مِنْ حَلْبَةِ ٱلسِّرْكِ." },
            { type: "reading", text: "كَانَ يُحَاوِلُ ٱلْقِيَامَ بِحَرَكَاتٍ بَهْلَوَانِيَّةٍ فَيَتَعَثَّرُ وَيَسْقُطُ." },
            { type: "vocab", items: [
              { word: "هُدْهُدٌ", img: "qiraa1/hoopoe.jpeg" }, { word: "مُهْرٌ", img: "qiraa1/foal.jpeg" },
              { word: "هَمْسَةٌ", img: "qiraa1/whisper.webp" }, { word: "هَدِيَّةٌ", img: "qiraa1/gift.webp" },
              { word: "هَوَاءٌ", img: "qiraa1/air.webp" }, { word: "هِزَّةٌ", img: "qiraa1/tremor.webp" },
            ]},
            { type: "exercise", text: "وَثَبَ ٱلْفَهْدُ بِرَشَاقَةٍ وَمَرَقَ مِنَ ٱلطَّوْقِ ٱلنَّارِيِّ.", img: "trainer_leopard.jpg" },
          ],
        },
        {
          id: "7-5", title: "قَصِيدَةُ الطَّاوُوسِ", letter: "🎵", image: "unit7_page81.jpg",
          items: [
            { type: "poem", text: "أَنْظُرْ إِلَى ٱلطَّاوُوسِ", text2: "فِي رِيشِهِ ٱلْبَدِيعِ" },
            { type: "poem", text: "يَخْتَالُ كَٱلْعَرُوسِ", text2: "فِي ثَوْبِهِ ٱلرَّفِيعِ" },
            { type: "poem", text: "أَلْوَانُهُ أَمْوَاجٌ", text2: "وَفَوْقَهُ قَوْسُ قُزَحَ" },
          ],
        },
      ],
    },
    {
      id: 8,
      title: "الوحدة الثامنة: أَنِيسِي فِي عَالَمِ الْقِصَصِ",
      emoji: "📚",
      color: "#14b8a6",
      bg: "#f0fdfa",
      lessons: [
        {
          id: "8-1", title: "النَّحْلَةُ وَٱلْفَرَاشَةُ", letter: "📖", image: "unit8_page82.jpg",
          items: [
            { type: "reading", text: "خَرَجَتْ فَرَاشَةٌ فِي يَوْمِ صَحْوٍ تَلْعَبُ بَيْنَ الزُّهُورِ." },
            { type: "reading", text: "مَرَّتْ بِٱلْفَرَاشَةِ نَحْلَةٌ فَضَمَّدَتْ جُرْحَهَا وَسَقَتْهَا مِنَ الْعَسَلِ فَبَرِئَتْ." },
            { type: "reading", text: "شَكَرَتِ الْفَرَاشَةُ النَّحْلَةَ وَطَارَتْ فَرِحَةً تَجُولُ بَيْنَ الزُّهُورِ." },
          ],
        },
        {
          id: "8-2", title: "أَمِينٌ وَٱلطَّائِرُ", letter: "📖", image: "unit8_page83.jpg",
          items: [
            { type: "reading", text: "رَسَمَ أَمِينٌ غُرْفَةً فَسِيحَةً عَلَى جُدْرَانِهَا مَصَابِيحُ وَعَلَى أَرْضِهَا زُهُورٌ." },
            { type: "reading", text: "أَخَذَ أَمِينٌ مِمْحَاتَهُ وَفَتَحَ فِي الْجِدَارِ نَافِذَةً. اِبْتَهَجَ الطَّائِرُ وَانْطَلَقَ فِي الْفَضَاءِ." },
          ],
        },
        {
          id: "8-3", title: "الْأَسَدُ وَالنَّمْلَةُ", letter: "📖", image: "unit8_page95.jpg",
          items: [
            { type: "reading", text: "كَانَتِ النَّمْلَةُ تَعْمَلُ فَسَمِعَتْ صَخَبًا. الْتَفَتَتْ فَإِذَا تَعْلَبٌ يَتَقَدَّمُ جَيْشًا مِنَ ٱلْحَيَوَانَاتِ." },
            { type: "reading", text: "دَخَلَتِ النَّمْلَةُ أُذُنَ الْأَسَدِ وَبَدَأَتْ تُدَغْدِغُهُ حَتَّى قَبِلَ شَرْطَهَا." },
            { type: "reading", text: "صَاحَ النَّمْلُ صَيْحَةَ الِانْتِصَارِ!" },
          ],
        },
        {
          id: "8-4", title: "فَرْحَةُ الْعِيدِ", letter: "📖", image: "unit8_page103.jpg",
          items: [
            { type: "reading", text: "خَرَجَ أَطْفَالُ «الْقَرْيَةِ السَّعِيدَةِ» يَرْتَدُونَ مَلَابِسَ جَدِيدَةً." },
            { type: "reading", text: "قَرَّرُوا أَنْ يَتَقَاسَمُوا ٱلْفَرَحَ مَعَ جَمِيعِ ٱلْأَطْفَالِ فِي كُلِّ عِيدٍ." },
          ],
        },
        {
          id: "8-5", title: "نَشِيدُ الْعُطْلَةِ", letter: "🎵", image: "unit8_page109.jpg",
          items: [
            { type: "poem", text: "أَقْبَلَ الصَّيْفُ ضَحُوكًا", text2: "وَانْقَضَى الْعَامُ جِهَادًا" },
            { type: "poem", text: "لِلرِّمَالِ الْبِيضِ", text2: "لِلْبَحْرِ الْجَمِيلِ" },
            { type: "poem", text: "يَا بَنِي الدَّرْسِ تَعَالَوْا", text2: "لِلْمَصِيفِ وَالْجَوِّ اللَّطِيفِ" },
          ],
        },
      ],
    },
  ],
};

// Export pour usage dans les pages
export const grade1Books = [kitabQiraa1];
export default grade1Books;
