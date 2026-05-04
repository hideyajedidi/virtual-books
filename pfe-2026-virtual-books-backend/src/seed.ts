import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Book } from './books/book.entity';
import { Unit } from './units/unit.entity';
import { Lesson } from './lessons/lesson.entity';
import { ContentBlock } from './content-blocks/content-block.entity';
import { Repository } from 'typeorm';
import { grade2ReadingData } from './data/grade2-reading';
import { grade2TamarinData } from './data/grade2-tamarin';

// ============================================
// GRADE 1 - QIRAA BOOK DATA
// ============================================
const grade1QiraaBook = {
  slug: "qiraa",
  title: "قِرَاءَة",
  titleAr: "قِرَاءَة",
  subtitle: "القراءة والكتابة",
  emoji: "📖",
  color: "#FF6B9D",
  colorLight: "#FFF0F6",
  shadow: "#FF6B9D40",
  progress: 65,
  totalLessons: 48,
  grade: 1,
  soundText: "قِراءة، كتاب القراءة والكتابة",
  cover: "/images/books/kitab1-cover.jpg",
  category: "لغة عربية",
  language: "ar",
};

const grade1QiraaUnits = [
  {
    unitId: "u1",
    title: "الوحدة الأولى: أَنِيسِي فِي مَدْرَسَتِي",
    emoji: "🏫",
    color: "#6366f1",
    bg: "#eef2ff",
    lessons: [
      {
        lessonId: "1-1", title: "النَّصُّ 1 – حَرْفُ الْبَاء", letter: "ب", image: "unit1_page4-5.jpg", items: [
          { type: "reading", text: "وَقَفَتْ رِحَابُ قُرْبَ ٱلْبَابِ وَقَالَتْ: - مَدْرَسَتُكَ جَمِيلَةٌ يَا رَبِيعُ! هَلْ تُحِبُّهَا؟" },
          { type: "reading", text: "- نَعَمْ يَا أُخْتِي. فِي مَدْرَسَتِي أَقْرَأُ وَأَكْتُبُ وَأَلْعَبُ." },
          {
            type: "vocab", items: [
              { word: "مِبْرَاةٌ", img: "sharpener.jpg" },
              { word: "سَبُّورَةٌ", img: "tableau.jpg" },
              { word: "مَكْتَبٌ", img: "bureau.jpg" },
              { word: "طَبَاشِيرُ", img: "crayon.jpg" },
              { word: "مِصْطَبَةٌ", img: "estrade.jpg" },
              { word: "حَاسُوبٌ", img: "ordinateur.jpg" },
            ]
          },
          { type: "exercise", text: "رِحَابُ تَرْسُمُ بَابَ ٱلْمَدْرَسَةِ.", img: "rihab.jpg" },
          { type: "exercise", text: "رَبِيعٌ يَلْعَبُ فِي ٱلسَّاحَةِ.", img: "rabii.jpg" },
        ]
      },
      {
        lessonId: "1-2", title: "النَّصُّ 2 – حَرْفُ اللّام", letter: "ل", image: "unit1_page6-7.jpg", items: [
          { type: "reading", text: "حَيَّى ٱلتَّلَامِيذُ ٱلْعَلَمَ. اِقْتَرَبَ رَبِيعٌ مِنْ أَمِيرَةَ وَمَالِكٍ وَدَلَالَ." },
          { type: "reading", text: "سَلَّمَ عَلَيْهِمْ، وَقَالَ: مُعَلِّمَتُنَا تَنْتَظِرُنَا أَمَامَ ٱلْقِسْمِ." },
          {
            type: "vocab", items: [
              { word: "قَلَمٌ", img: "stylo.jpg" },
              { word: "أَعْلَامٌ", img: "drapeaux.jpg" },
              { word: "طِفْلٌ", img: "child.jpg" },
              { word: "أَقْلَامٌ فِي مِقْلَمَةٍ", img: "trousse.jpg" },
              { word: "عَلَمٌ يُرَفْرِفُ عَالِيًا", img: "drapeau.jpg" },
              { word: "أَطْفَالٌ حَوْلَ ٱلْعَلَمِ", img: "children_flag.jpg" },
            ]
          },
          { type: "exercise", text: "أَقْلَامُ دَلَالَ فِي ٱلْمِقْلَمَةِ.", img: "dalal_pens.jpg" },
          { type: "exercise", text: "حَيَّى ٱلْأَطْفَالُ وَٱلْمُعَلِّمَةُ ٱلْعَلَمَ.", img: "saluting_flag.jpg" },
        ]
      },
      {
        lessonId: "1-3", title: "النَّصُّ 3 – حَرْفُ الْمِيم", letter: "م", image: "unit1_page8-9.jpg", items: [
          { type: "reading", text: "اِصْطَفَّ ٱلتَّلَامِيذُ أَمَامَ ٱلْقِسْمِ. رَحَّبَ مُدِيرُ ٱلْمَدْرَسَةِ بِكُلِّ ٱلتَّلَامِيذِ." },
          { type: "reading", text: "اِبْتَسَمَ ٱلتَّلَامِيذُ وَدَخَلُوا ٱلْقِسْمَ فِي نِظَامٍ." },
          {
            type: "vocab", items: [
              { word: "مِحْفَظَةٌ", img: "cartable.jpg" },
              { word: "مِمْحَاةٌ", img: "gomme.jpg" },
              { word: "مِقَصٌّ", img: "ciseau.jpg" },
              { word: "مَعْرِضُ رُسُومٍ", img: "galerie.jpg" },
              { word: "مِيدَعَةٌ حَمْرَاءُ", img: "tablier.jpg" },
              { word: "مَمَرُّ ٱلْمُتَرَجِلِينَ", img: "passage.jpg" },
            ]
          },
          { type: "exercise", text: "فِي ٱلْمَدْرَسَةِ مَعْرِضُ رُسُومٍ.", img: "exhibition.jpg" },
          { type: "exercise", text: "ٱلْأَطْفَالُ قُرْبَ مَمَرِّ ٱلْمُتَرَجِلِينَ.", img: "children_crosswalk.jpg" },
        ]
      },
      {
        lessonId: "1-4", title: "النَّصُّ 4 – حَرْفُ الرَّاء", letter: "ر", image: "unit1_page10-11.jpg", items: [
          { type: "reading", text: "أَشَارَتِ ٱلْمُعَلِّمَةُ إِلَى رَبِيعٍ، فَوَقَفَ قُرْبَ ٱلسَّبُّورَةِ وَأَنْشَدَ: - عَادَ أَبِي لِلدَّارِ." },
          { type: "reading", text: "رَدَّدَ كُلُّ ٱلتَّلَامِيذِ ٱلْأُنْشُودَةَ فِي سُرُورٍ." },
          {
            type: "vocab", items: [
              { word: "مِسْطَرَةٌ", img: "ruler.jpg" },
              { word: "دَرَجٌ", img: "escalier.jpg" },
              { word: "كُرْسِيٌّ", img: "chaise.jpg" },
              { word: "رِسَالَةٌ قَصِيرَةٌ", img: "sms.jpg" },
              { word: "رِوَاقُ ٱلْمَدْرَسَةِ", img: "couloir.jpg" },
              { word: "سَيَّارَةُ سِبَاقٍ", img: "car.jpg" },
            ]
          },
          { type: "exercise", text: "تَكْتُبُ مَرَامُ رِسَالَةً قَصِيرَةً.", img: "maram_writing.jpg" },
          { type: "exercise", text: "يَلْعَبُ رَامِي بِسَيَّارَةِ سِبَاقٍ.", img: "rami_playing.jpg" },
        ]
      },
      {
        lessonId: "1-5", title: "النَّصُّ التَّأْلِيفِيّ – ب ل م ر", letter: "★", image: "unit1_page12.jpg", items: [
          { type: "reading", text: "رَسَمَ رَبِيعٌ سَيَّارَةَ سِبَاقٍ، وَرَسَمَ مَالِكٌ بَابَ ٱلْمَدْرَسَةِ، وَرَسَمَتْ أَمِيرَةُ عَلَمَ بِلَادِنَا يُرَفْرِفُ عَالِيًا." },
          { type: "reading", text: "قَالَ رَبِيعٌ: - مَا أَجْمَلَ رَسْمَكِ يَا أَمِيرَةُ!" },
          { type: "reading", text: "قَالَتِ ٱلْمُعَلِّمَةُ: - كُلُّ رُسُومِكُمْ جَمِيلَةٌ!" },
        ]
      },
      {
        lessonId: "1-6", title: "قَصِيدَةُ مَدْرَسَتِي", letter: "🎵", image: "unit1_page13.jpg", items: [
          { type: "poem", text: "أُحِبُّ فِي مَدْرَسَتِي", text2: "ٱللِّقَاءَ بِٱلْأَصْحَابِ" },
          { type: "poem", text: "وَٱللَّهْوَ فِي سَاحَتِهَا", text2: "وَصُحْبَةَ ٱلْكِتَابِ" },
          { type: "poem", text: "مُنْتَظِرًا فِي لَهْفَةٍ", text2: "بَقِيَّةَ ٱلْأَحْبَابِ" },
          { type: "poem", text: "أَسْعَى بِهَا مُنْدَفِعًا", text2: "لِلْعِلْمِ وَٱلْآدَابِ" },
          { type: "poem", text: "وَفِي يَدِي مِحْفَظَتِي", text2: "كَٱلْفَارِسِ ٱلْمُهَابِ" },
        ]
      },
    ]
  },
  {
    unitId: "u2",
    title: "الوحدة الثانية: أَنِيسِي فِي أَهْلِي",
    emoji: "🏠",
    color: "#8b5cf6",
    bg: "#f5f3ff",
    lessons: [
      {
        lessonId: "2-1", title: "النَّصُّ 1 – حَرْفُ الدَّال", letter: "د", image: "unit2_page16-17.jpg", items: [
          { type: "reading", text: "وَقَفَ أَحْمَدُ فِي مَدْخَلِ دَارِ صَدِيقِهِ مُرَادٍ وَسَلَّمَ فِي أَدَبٍ." },
          { type: "reading", text: "قَالَتْ أُمُّ مُرَادٍ: «مَرْحَبًا بِكَ. حَدَّثَنِي عَنْكَ مُرَادٌ كَثِيرًا»" },
          {
            type: "vocab", items: [
              { word: "أَوْلَادٌ", img: "boys.jpg" },
              { word: "دِيكٌ", img: "coq.jpg" },
              { word: "وَرْدَةٌ", img: "flower.jpg" },
              { word: "دَوَّامَةٌ", img: "toupie.jpg" },
              { word: "دِيكٌ رُومِيٌّ", img: "dindon.jpg" },
              { word: "بَاقَةُ وُرُودٍ", img: "bouquet.jpg" },
            ]
          },
          { type: "exercise", text: "فِي ٱلْبُسْتَانِ دِيكٌ رُومِيٌّ.", img: "garden_turkey.jpg" },
          { type: "exercise", text: "عَلَى مَكْتَبِ ٱلْمُدِيرِ بَاقَةُ وُرُودٍ.", img: "manager_desk_roses.jpg" },
        ]
      },
      {
        lessonId: "2-2", title: "النَّصُّ 2 – حَرْفُ السِّين", letter: "س", image: "unit2_page18-19.jpg", items: [
          { type: "reading", text: "كَانَ مُرَادٌ جَالِسًا إِلَى ٱلْحَاسُوبِ. سَمِعَ أَحْمَدَ فَأَسْرَعَ إِلَيْهِ: «أَهْلًا وَسَهْلًا!»" },
          { type: "reading", text: "جَلَسَ أَحْمَدُ فِي مَكَانِ مُرَادٍ وَرَسَمَ بُسْتَانًا فَسِيحًا." },
          {
            type: "vocab", items: [
              { word: "فَانُوسٌ", img: "lantern.jpg" },
              { word: "سِتَارٌ", img: "curtain.jpg" },
              { word: "فُسْتَانٌ", img: "dress.jpg" },
              { word: "بِسَاطٌ", img: "rug.jpg" },
              { word: "شَاشَةُ ٱلْحَاسُوبِ", img: "computer_screen.jpg" },
              { word: "مَرْبَى أَسْمَاكٍ", img: "aquarium.jpg" },
            ]
          },
          { type: "exercise", text: "تَسَابَقَ سَامِي وَسَمَرُ فِي ٱلرَّسْمِ عَلَى شَاشَةِ ٱلْحَاسُوبِ.", img: "kids_computer.jpg" },
        ]
      },
      {
        lessonId: "2-3", title: "النَّصُّ 3 – حَرْفُ الْكَاف", letter: "ك", image: "unit2_page20-21.jpg", items: [
          { type: "reading", text: "اِخْتَبَأَ أَحْمَدُ فِي رُكْنٍ مِنْ بُسْتَانِ ٱلْجَدَّةِ نَادِرَةَ. أَطَلَّ عَلَيْهِ دِيكٌ رُومِيٌّ كَبِيرٌ فَصَاحَ." },
          { type: "reading", text: "قَالَ مُرَادٌ: «خِفْتَ مِنْ دِيكِ جَدَّتِي؟ مَاذَا لَوْ رَأَيْتَ كَلْبَهَا؟!»" },
          {
            type: "vocab", items: [
              { word: "كُرَّاسٌ", img: "notebook.jpg" },
              { word: "شُبَّاكٌ", img: "window.jpg" },
              { word: "أَرِيكَةٌ", img: "sofa.jpg" },
              { word: "كِتَابُ ٱلْقِرَاءَةِ", img: "reading_book.jpg" },
              { word: "شُبَّاكٌ مَفْتُوحٌ", img: "open_window.jpg" },
              { word: "حِكَايَاتٌ عَجِيبَةٌ", img: "stories.jpg" },
            ]
          },
          { type: "exercise", text: "كُلَّ مَسَاءٍ تَجْلِسُ أُمُّ مُرَادٍ عَلَى أَرِيكَةٍ وَتَقْرَأُ حِكَايَاتٍ.", img: "mom_reading.jpg" },
        ]
      },
      {
        lessonId: "2-4", title: "النَّصُّ 4 – حَرْفُ النُّون", letter: "ن", image: "unit2_page22-23.jpg", items: [
          { type: "reading", text: "نَظَرَ أَحْمَدُ إِلَى فِنَاءِ مَنْزِلِ ٱلْجَدَّةِ نَادِرَةَ بِإِعْجَابٍ." },
          { type: "reading", text: "ٱلْفِنَاءُ كَبِيرٌ، فِي وَسَطِهِ شَجَرَةُ لَيْمُونٍ، وَفِي كُلِّ رُكْنٍ شُجَيْرَةُ وَرْدٍ." },
          {
            type: "vocab", items: [
              { word: "أَسْنَانٌ", img: "teeth.jpg" },
              { word: "صَابُونٌ", img: "soap.jpg" },
              { word: "حَنَفِيَّةٌ", img: "faucet.jpg" },
              { word: "مَنْزِلٌ", img: "house.jpg" },
              { word: "نَافُورَةٌ مِنَ ٱلْمَرْمَرِ", img: "fountain.jpg" },
              { word: "قِنْدِيلٌ مُعَلَّقٌ", img: "lantern_hanging.jpg" },
            ]
          },
          { type: "exercise", text: "مَنْزِلُ جَدَّتِي عَتِيقٌ: فِي وَسَطِ ٱلْفِنَاءِ نَافُورَةٌ مِنَ ٱلْمَرْمَرِ.", img: "old_house_courtyard.jpg" },
        ]
      },
      {
        lessonId: "2-5", title: "النَّصُّ التَّأْلِيفِيّ – د س ك ن", letter: "★", image: "unit2_page24.jpg", items: [
          { type: "reading", text: "فِي ٱلْمَسَاءِ وَدَّعَ أَحْمَدُ صَدِيقَهُ وَقَالَ: شُكْرًا عَلَى حُسْنِ ٱسْتِقْبَالِكُمْ، لَنْ أَنْسَى هَذَا ٱلْيَوْمَ!" },
          { type: "reading", text: "رَدَّ مُرَادٌ مُبْتَسِمًا: وَلَنْ تَنْسَى صَدِيقَنَا ٱلدِّيكَ ٱلرُّومِيَّ!" },
        ]
      },
      {
        lessonId: "2-6", title: "قَصِيدَةُ يَا أَبِي", letter: "🎵", image: "unit2_page25.jpg", items: [
          { type: "poem", text: "يَا أَبِي حُلْوَ ٱلْمُحَيَّا", text2: "ضُمَّنِي ضَمًّا قَوِيَّا" },
          { type: "poem", text: "ضُمَّنِي مَازِلْتُ طِفْلًا", text2: "يَا أَبِي وَٱهْمِسْ بُنَيَّا" },
          { type: "poem", text: "أَنْتَ كَفٌّ مِنْ عَبِيرٍ", text2: "تَمْسَحُ ٱلْجُرْحَ ٱلطَّرِيَّا" },
          { type: "poem", text: "يَا أَبِي قَدْ صُغْتُ حُبِّي", text2: "لَكَ لَحْنًا عَرَبِيَّا" },
        ]
      },
    ]
  },
  {
    unitId: "u3",
    title: "الوحدة الثالثة: أَنِيسِي فِي صِحَّتِي وَسَلَامَتِي",
    emoji: "🌿",
    color: "#10b981",
    bg: "#ecfdf5",
    lessons: [
      {
        lessonId: "3-1", title: "النَّصُّ 1 – حَرْفُ الْفَاء", letter: "ف", image: "unit3_page28-29.jpg", items: [
          { type: "reading", text: "أَفَاقَتْ فِرْدَوْسُ بَاكِرًا. غَسَلَتْ وَجْهَهَا وَأَطْرَافَهَا بِٱلْمَاءِ وَٱلصَّابُونِ." },
          { type: "reading", text: "تَنَاوَلَتْ فِرْدَوْسُ فَطُورَ ٱلصَّبَاحِ وَنَظَّفَتْ أَسْنَانَهَا." },
          {
            type: "vocab", items: [
              { word: "قُفَّةٌ", img: "basket.jpg" },
              { word: "قُفَّازَانِ", img: "gloves.jpg" },
              { word: "فَطُورٌ صِحِّيٌّ", img: "healthy_breakfast.jpg" },
              { word: "فُرْشَاةٌ وَمَعْجُونٌ", img: "brush_toothpaste.jpg" },
              { word: "فِنْجَانُ حَلِيبٍ", img: "milk_cup.jpg" },
              { word: "مِنْشَفَةٌ نَظِيفَةٌ", img: "towel.jpg" },
            ]
          },
          { type: "exercise", text: "نَظَّفَ فَارِسٌ أَسْنَانَهُ بِٱلْفُرْشَاةِ وَٱلْمَعْجُونِ.", img: "brushing_teeth.jpg" },
        ]
      },
      {
        lessonId: "3-2", title: "النَّصُّ 2 – حَرْفُ التَّاء", letter: "ت", image: "unit3_page30-31.jpg", items: [
          { type: "reading", text: "- هَلْ رَتَّبْتَ غُرْفَتَكَ يَا حَاتِمُ؟ - كُلُّ أَدَوَاتِي فِي ٱلْمِحْفَظَةِ، حَتَّى ٱلْمِبْرَاةُ!" },
          { type: "reading", text: "- أَحْسَنْتَ! لَقَدْ رَصَّفْتُ ٱلْكُتُبَ عَلَى ٱلرَّفِّ وَمَسَحْتُ مَكْتَبِي." },
          {
            type: "vocab", items: [
              { word: "تُفَّاحٌ", img: "apples.jpg" },
              { word: "طَاوِلَةٌ", img: "table.jpg" },
              { word: "شَوْكَةٌ", img: "fork.jpg" },
              { word: "تُوتٌ", img: "berries.jpg" },
              { word: "خِزَانَةٌ", img: "closet.jpg" },
              { word: "مَائِدَةُ ٱلطَّعَامِ", img: "dining_table.jpg" },
            ]
          },
          { type: "exercise", text: "رَتَّبَتْ تَسْنِيمُ غُرْفَتَهَا وَرَصَّفَتْ أَدَوَاتِهَا عَلَى ٱلطَّاوِلَةِ.", img: "room_organized.jpg" },
        ]
      },
      {
        lessonId: "3-3", title: "النَّصُّ 3 – حَرْفُ الْقَاف", letter: "ق", image: "unit3_page32-33.jpg", items: [
          { type: "reading", text: "وَقَفَتِ ٱلْمُمَرِّضَةُ فِي ٱلرِّوَاقِ، فَرَأَتْ طَارِقًا يَلُمُّ ٱلْأَوْرَاقَ." },
          { type: "reading", text: "قَالَتْ: هَذِهِ مَدْرَسَةٌ تَرُوقُ ٱلزَّائِرَ." },
          {
            type: "vocab", items: [
              { word: "رِوَاقٌ", img: "couloir.jpg" },
              { word: "مِعْزَقَةٌ", img: "hoe.jpg" },
              { word: "نَقَّالَةٌ", img: "stretcher.jpg" },
              { word: "لَوْحَةٌ رَقْمِيَّةٌ", img: "tablet.jpg" },
              { word: "قَاعَةُ تَدْرِيسٍ", img: "classroom.jpg" },
              { word: "مِقَصُّ تَقْلِيمٍ", img: "pruning_shears.jpg" },
            ]
          },
          { type: "exercise", text: "فِي قَاعَةِ ٱلتَّدْرِيسِ لَوْحَةٌ رَقْمِيَّةٌ وَمَقَاعِدُ مُرِيحَةٌ.", img: "digital_classroom.jpg" },
        ]
      },
      {
        lessonId: "3-4", title: "النَّصُّ 4 – حَرْفُ الْحَاء", letter: "ح", image: "unit3_page34-35.jpg", items: [
          { type: "reading", text: "فَتَحَتِ ٱلْمُمَرِّضَةُ حَقِيبَتَهَا وَقَالَتْ: «ٱلْيَوْمَ مَوْعِدُ ٱلتَّلْقِيحِ»." },
          { type: "reading", text: "قَالَتِ ٱلْمُمَرِّضَةُ: «أَحْسَنْتُمْ! ٱلتَّلْقِيحُ يَحْمِيكُمْ»" },
          {
            type: "vocab", items: [
              { word: "جُرْحٌ", img: "wound.jpg" },
              { word: "مِحْرَارٌ", img: "thermometer.jpg" },
              { word: "فَحْصٌ طِبِّيٌّ", img: "medical_exam.jpg" },
              { word: "قُطْنٌ صِحِّيٌّ", img: "cotton.jpg" },
              { word: "أُنْبُوبُ تَحَالِيلَ", img: "test_tube.jpg" },
              { word: "حِزَامُ ٱلْأَمَانِ", img: "seatbelt.jpg" },
            ]
          },
          { type: "exercise", text: "مَاذَا فِي حَقِيبَةِ ٱلْمُمَرِّضَةِ؟ مِحْرَارٌ وَقُطْنٌ وَحُقْنَةٌ.", img: "nurse_bag.jpg" },
        ]
      },
      {
        lessonId: "3-5", title: "النَّصُّ التَّأْلِيفِيّ – ف ت ق ح", letter: "★", image: "unit3_page36.jpg", items: [
          { type: "reading", text: "حَرَّكَتْ فِرْدَوْسُ أَنَامِلَهَا عَلَى شَاشَةِ لَوْحَتِهَا ٱلرَّقْمِيَّةِ فِي سُرُورٍ." },
        ]
      },
      {
        lessonId: "3-6", title: "قَصِيدَةُ الطِّفْلُ وَٱلْمِرْآةُ", letter: "🎵", image: "unit3_page37.jpg", items: [
          { type: "poem", text: "قَالَتْ لِيَ ٱلْمِرْآةْ", text2: "مَا أَجْمَلَ ٱلْحَيَاةْ" },
          { type: "poem", text: "جَمَالُهَا نَظَافَةْ", text2: "وَحُسْنُهَا لَطَافَةْ" },
          { type: "poem", text: "فَكُنْ نَظِيفًا دَائِمًا", text2: "وَٱلْقَ ٱلرِّفَاقَ بَاسِمًا" },
          { type: "poem", text: "نَظَافَةُ ٱلْأَبْدَانِ", text2: "مِنْ صِحَّةِ ٱلْإِيمَانِ" },
        ]
      },
    ]
  },
  {
    unitId: "u4",
    title: "الوحدة الرابعة: أَنِيسِي فِي فَصْلِ الشِّتَاءِ",
    emoji: "❄️",
    color: "#0ea5e9",
    bg: "#f0f9ff",
    lessons: [
      {
        lessonId: "4-1", title: "النَّصُّ – الْهَمْزَةُ", letter: "ء", image: "unit4_page40.jpg", items: [
          { type: "reading", text: "أُمِّي! ٱلْمَطَرُ يَهْطِلُ! كَيْفَ أَذْهَبُ إِلَى ٱلْمَدْرَسَةِ ٱلْآنَ؟" },
          { type: "reading", text: "ٱلْبَسِي مِعْطَفَكِ يَا سَنَاءُ. سَيَكُفُّ ٱلْمَطَرُ بَعْدَ دَقَائِقَ." },
          {
            type: "vocab", items: [
              { word: "نَوْءٌ", img: "rainy_season.jpg" },
              { word: "بِئْرٌ", img: "well.jpg" },
              { word: "مِدْفَأَةٌ", img: "fireplace.jpg" },
              { word: "عَبَاءَةٌ مِنَ ٱلصُّوفِ", img: "wool_cloak.jpg" },
              { word: "حِذَاءٌ مَطَّاطِيٌّ", img: "rubber_boots.jpg" },
              { word: "أَشْجَارُ بُرْتُقَالٍ", img: "orange_trees.jpg" },
            ]
          },
          { type: "exercise", text: "نَزَعَ جَدِّي عَبَاءَةَ ٱلصُّوفِ وَجَلَسَ قُرْبَ ٱلْمِدْفَأَةِ.", img: "grandfather_fireplace.jpg" },
        ]
      },
      {
        lessonId: "4-2", title: "النَّصُّ – حَرْفُ الطَّاء", letter: "ط", image: "unit4_page42.jpg", items: [
          { type: "reading", text: "ٱلْأَطْفَالُ فِي ٱلطَّرِيقِ إِلَى ٱلْمَدْرَسَةِ يُغَالِبُونَ ٱلرِّيحَ." },
          { type: "exercise", text: "رَأَى ٱلطِّفْلَانِ قُطَيْطَاتٍ مُبَلَّلَةً تَئِنُّ.", img: "children_umbrella.jpg" },
        ]
      },
      {
        lessonId: "4-3", title: "النَّصُّ 3 – حَرْفُ الزَّاي", letter: "ز", image: "unit4_page44-45.jpg", items: [
          { type: "reading", text: "زَارَ ٱلْأَطْفَالُ ضَيْعَةَ ٱلْعَمِّ حَمْزَةَ." },
          { type: "reading", text: "مَأْمَأَتِ ٱلْعَنْزَةُ فَضَحِكَ ٱلْأَطْفَالُ." },
          {
            type: "vocab", items: [
              { word: "حَلَازِينُ", img: "snails.jpg" },
              { word: "زَوْبَعَةٌ", img: "whirlwind.jpg" },
              { word: "جَزَرٌ", img: "carrots.jpg" },
              { word: "زَرِيبَةُ ٱلْأَغْنَامِ", img: "sheep_pen.jpg" },
              { word: "مَزْرَعَةٌ خُضْرٌ", img: "vegetable_farm.jpg" },
              { word: "زَرَابِيُّ مُزَرْكَشَةٌ", img: "decorated_carpets.jpg" },
            ]
          },
          { type: "exercise", text: "هَيَّا كُلُوهَا بِزَيْتِ ٱلزَّيْتُونِ ٱلْبِكْرِ. هَنِيئًا لَكُمْ.", img: "faiza_bread.jpg" },
        ]
      },
      {
        lessonId: "4-4", title: "النَّصُّ 4 – حَرْفُ الْوَاو", letter: "و", image: "unit4_page46-47.jpg", items: [
          { type: "reading", text: "فِي إِحْدَى لَيَالِي ٱلشِّتَاءِ، تَحَلَّقَ ٱلْأَطْفَالُ حَوْلَ ٱلْجَدَّةِ." },
          { type: "reading", text: "بَدَأَتِ ٱلْجَدَّةُ سَلْوَى تَرْوِي لَهُمْ حِكَايَةَ ٱلطَّاوُوسِ ٱلْمُتَكَبِّرِ." },
          {
            type: "vocab", items: [
              { word: "وِسَادَةٌ", img: "pillow.jpg" },
              { word: "جَوَارِبُ", img: "socks.jpg" },
              { word: "مَوْقِدٌ", img: "heater.jpg" },
              { word: "وِشَاحٌ صُوفِيٌّ", img: "wool_scarf.jpg" },
              { word: "جَمْرٌ مُتَوَهِّجٌ", img: "glowing_coals.jpg" },
              { word: "مِعْطَفٌ مِنَ ٱلْفَرْوِ", img: "fur_coat.jpg" },
            ]
          },
          { type: "exercise", text: "اِلْتَفَّتْ سُوسَنُ بِوِشَاحِ جَدَّتِهَا ٱلصُّوفِيِّ.", img: "soussan_story.jpg" },
        ]
      },
      {
        lessonId: "4-5", title: "نَشِيدُ ٱلْمَطَرِ", letter: "🎵", image: "unit4_page48-49.jpg", items: [
          { type: "poem", text: "يَأْتِي ٱلْمَطَرْ", text2: "وَيَنْهَمِرْ" },
          { type: "poem", text: "عَلَى ٱلْبِحَارِ", text2: "وَٱلْجُزُرْ" },
          { type: "poem", text: "فَٱلْعُشْبُ مِنْهُ يَزْدَهِرْ", text2: "وَٱلطَّيْرُ يَزْهُو وَٱلشَّجَرُ" },
        ]
      },
    ]
  },
  {
    unitId: "u5",
    title: "الوحدة الخامسة: أَنِيسِي فِي عَالَمِ الْمِهَنِ",
    emoji: "🔨",
    color: "#f59e0b",
    bg: "#fffbeb",
    lessons: [
      {
        lessonId: "5-1", title: "النَّصُّ 1 – حَرْفُ الْجِيم", letter: "ج", image: "unit5_page52-53.jpg", items: [
          { type: "reading", text: "هَذَا نَادِي ٱلنِّجَارَةِ يَا جَدِّي، وَأَنَا أَتَدَرَّبُ فِيهِ مَعَ أَصْحَابِي." },
          { type: "reading", text: "لَقَدْ صَنَعْنَا رُفُوفًا لِمَكْتَبَةِ قِسْمِنَا." },
          {
            type: "vocab", items: [
              { word: "آجُرٌّ", img: "bricks.jpg" },
              { word: "جِرَابٌ", img: "bag.jpg" },
              { word: "سَرْجٌ", img: "saddle.jpg" },
              { word: "حِجَارَةٌ مَنْقُوشَةٌ", img: "engraved_stone.jpg" },
              { word: "مِنْجَرٌ آلِيٌّ", img: "electric_plane.jpg" },
              { word: "مِنْسَجٌ خَشَبِيٌّ", img: "wooden_loom.jpg" },
            ]
          },
          { type: "exercise", text: "جَمَعَ نَجِيبٌ أَجْرَّاتٍ وَبَنَى جِدَارًا صَغِيرًا.", img: "najib_wall.jpg" },
        ]
      },
      {
        lessonId: "5-2", title: "النَّصُّ 2 – حَرْفُ الشِّين", letter: "ش", image: "unit5_page54.jpg", items: [
          { type: "reading", text: "وَصَلَ شُكْرِي إِلَى دُكَّانٍ عَلَى بَابِهِ أَطْبَاقٌ مَنْقُوشَةٌ." },
          { type: "reading", text: "إِنَّهُ نَقَّاشٌ. أَتُحِبُّ أَنْ يُعَلِّمَكَ ٱلنَّقْشَ؟" },
          {
            type: "vocab", items: [
              { word: "طَرْبُوشٌ", img: "tarbush.jpg" },
              { word: "شَاشِيَّةٌ", img: "chechia.jpg" },
              { word: "مِنْقَاشٌ", img: "chisel.jpg" },
              { word: "مُكَعَّبَاتُ ٱلشَّمْعِ", img: "wax_cubes.jpg" },
              { word: "شَمْعَدَانٌ فِضِّيٌّ", img: "silver_candlestick.jpg" },
              { word: "مَنْقُوشٌ", img: "engraved.jpg" },
            ]
          },
          { type: "exercise", text: "نَقَشَ شُكْرِي عَلَى مُكَعَّبَاتِ ٱلشَّمْعِ فَرَاشَاتٍ.", img: "chokri_engraving.jpg" },
        ]
      },
      {
        lessonId: "5-3", title: "النَّصُّ 3 – حَرْفُ الْعَيْن", letter: "ع", image: "unit5_page50.jpg", items: [
          { type: "reading", text: "رَافَقْنَا مُعَلِّمَتَنَا إِلَى ٱلْمَخْبَزَةِ. رَحَّبَ بِنَا ٱلْخَبَّازُ." },
          { type: "reading", text: "صَنَعَ ٱلْخَبَّازُ عِدَّةَ أَنْوَاعٍ مِنَ ٱلْخُبْزِ." },
          {
            type: "vocab", items: [
              { word: "قَوْقَعَةٌ", img: "snail_shell.jpg" },
              { word: "قُصْعَةٌ", img: "bowl.jpg" },
              { word: "نَعْنَاعٌ", img: "mint.jpg" },
              { word: "مِعْجَنٌ آلِيٌّ", img: "electric_mixer.jpg" },
              { word: "سُكَّرٌ مُعَطَّرٌ", img: "flavored_sugar.jpg" },
            ]
          },
          { type: "exercise", text: "أَعْجِنُ خَلِيطَ ٱلدَّقِيقِ وَٱلزِّيتِ وَٱلسُّكَّرِ وَٱلْبَيْضِ.", img: "cake_recipe.jpg" },
        ]
      },
      {
        lessonId: "5-4", title: "النَّصُّ 4 – حَرْفُ الْخَاء", letter: "خ", image: "unit5_page52.jpg", items: [
          { type: "reading", text: "دَخَلَتْ خُلُودُ مَعْمَلَ ٱلْعَمِّ مُخْتَارٍ. وَقَفَتْ قُرْبَ خَزَّافٍ يَصْنَعُ خَابِيَةً." },
          { type: "reading", text: "خَدِيجَةُ هِيَ ٱلَّتِي تُزَخْرِفُهَا بِأَشْكَالٍ وَأَلْوَانٍ مُخْتَلِفَةٍ." },
          {
            type: "vocab", items: [
              { word: "خَابِيَةٌ", img: "clay_jar.jpg" },
              { word: "خَرَزَاتٌ", img: "beads.jpg" },
              { word: "خَلْخَالٌ", img: "anklet.jpg" },
              { word: "زُجَاجٌ مَنْفُوخٌ", img: "blown_glass.jpg" },
              { word: "سَعَفُ ٱلنَّخِيلِ", img: "palm_leaves.jpg" },
              { word: "خُيُوطٌ صُوفِيَّةٌ", img: "wool_threads.jpg" },
            ]
          },
          { type: "exercise", text: "زَخْرَفَتْهُ بِخَرَزَاتٍ مُخْتَلِفَةِ ٱلْأَلْوَانِ. فَهَلْ أَعْجَبَكِ؟", img: "hloud_doll.jpg" },
        ]
      },
      {
        lessonId: "5-5", title: "نَشِيدُ الْمِهَنِ", letter: "🎵", image: "unit5_page60-61.jpg", items: [
          { type: "poem", text: "ٱلنَّجَّارُ: مِهْنَتِي خَيْرُ ٱلْمِهَنْ", text2: "وَبِهَا يَرْقَى ٱلْوَطَنْ" },
          { type: "poem", text: "ٱلْمُمَرِّضَةُ: أُخَفِّفُ ٱلْكُرُوبَ", text2: "وَأُطْرِدُ ٱلْهُمُومَا" },
          { type: "poem", text: "ٱلْحَدَّادُ: أَنَا أَبُو ٱلسِّنْدَانِ", text2: "مُرَوِّضُ ٱلْقُضْبَانِ" },
        ]
      },
    ]
  },
  {
    unitId: "u6",
    title: "الوحدة السادسة: أَنِيسِي فِي فَصْلِ الرَّبِيعِ",
    emoji: "🌸",
    color: "#ec4899",
    bg: "#fdf2f8",
    lessons: [
      {
        lessonId: "6-1", title: "النَّصُّ 1 – حَرْفُ الصَّاد", letter: "ص", image: "unit6_page62.jpg", items: [
          { type: "reading", text: "ٱلْفَصْلُ رَبِيعٌ وَٱلسَّمَاءُ صَافِيَةٌ. وَضَعَ صَابِرٌ قَفَصًا عَلَى غُصْنِ شَجَرَةٍ." },
          { type: "reading", text: "«عَجَبًا! ٱلْعَصَافِيرُ تَرْقُصُ حَوْلَ ٱلْقَفَصِ وَلَا تَدْخُلُهُ!»" },
          {
            type: "vocab", items: [
              { word: "صَبَّارٌ", img: "cactus.jpg" },
              { word: "صَنَوْبَرٌ", img: "pine_tree.jpg" },
              { word: "قَصَبَةُ صَيْدٍ", img: "fishing_rod.jpg" },
              { word: "عَسَلٌ مُصَفًّى", img: "filtered_honey.jpg" },
              { word: "عَصِيرُ إِجَّاصٍ", img: "pear_juice.jpg" },
              { word: "أَصِيصٌ", img: "flower_pot.jpg" },
            ]
          },
          { type: "exercise", text: "ٱلْعَصَافِيرُ تُحِبُّ أَنْ تَعِيشَ حُرَّةً طَلِيقَةً.", img: "sparrows_window.jpg" },
        ]
      },
      {
        lessonId: "6-2", title: "النَّصُّ 2 – حَرْفُ الْيَاء", letter: "ي", image: "unit6_page64.jpg", items: [
          { type: "reading", text: "تَعَالَيْ يَا مَرْيَمُ. ٱلْيَوْمَ نَشْرَعُ فِي جَنْيِ زَهْرِ ٱللَّيْمُونِ." },
          { type: "reading", text: "أُتْرُكِي ٱلنَّحْلَ يَجْمَعْ رَحِيقَ ٱلزَّهْرِ لِيَصْنَعَ لَنَا عَسَلًا لَذِيذًا." },
          {
            type: "vocab", items: [
              { word: "عَيْنٌ", img: "spring.jpg" },
              { word: "طُيُورٌ", img: "birds.jpg" },
              { word: "يَعْسُوبٌ", img: "bee_queen.jpg" },
              { word: "يَنْبُوعٌ", img: "fountain.jpg" },
              { word: "يَمَامَةٌ", img: "dove.jpg" },
              { word: "طَوْقُ يَاسَمِينٍ", img: "jasmine_necklace.jpg" },
            ]
          },
          { type: "exercise", text: "اِبْتَعِدْ عَنِ ٱلنَّحْلِ. إِنَّهُ لَيْسَ كَٱلْفَرَاشَاتِ!", img: "youssef_butterflies.jpg" },
        ]
      },
      {
        lessonId: "6-3", title: "النَّصُّ 3 – حَرْفُ الضَّاد", letter: "ض", image: "unit6_page66.jpg", items: [
          { type: "reading", text: "اِنْتَشَرَ ٱلْأَطْفَالُ فِي ٱلْمَرْعَى ٱلْأَخْضَرِ وَرَكَضُوا مَعَ ٱلْخِرْفَانِ ٱلْبَيْضَاءِ." },
          { type: "reading", text: "قَالَ رِيَاضٌ: «هَيَّا نَلْعَبِ ٱلْغُمَيْضَى!»" },
          {
            type: "vocab", items: [
              { word: "ضَفِيرَةٌ", img: "braid.jpg" },
              { word: "ضِفْدَعٌ", img: "frog.jpg" },
              { word: "ضَبُعٌ", img: "hyena.jpg" },
              { word: "كُرَةُ ٱلْمِضْرَبِ", img: "tennis_ball.jpg" },
              { word: "أُقْحُوَانٌ أَبْيَضُ", img: "white_daisy.jpg" },
              { word: "مَرْبَضُ ٱلْخَيْلِ", img: "horse_stable.jpg" },
            ]
          },
          { type: "exercise", text: "قَبَضَتْ رَاضِيَةُ عَلَى رِيَاضٍ وَقَالَتْ: «ٱلْآنَ جَاءَ دَوْرُكَ».", img: "children_hide_seek.jpg" },
        ]
      },
      {
        lessonId: "6-4", title: "النَّصُّ 4 – حَرْفُ الْغَيْن", letter: "غ", image: "unit6_page68.jpg", items: [
          { type: "reading", text: "أَيْنَ تَقْضِينَ وَقْتَ ٱلْفَرَاغِ يَا غَادَةُ؟" },
          { type: "reading", text: "أَلْعَبُ ٱلْغُمَيْضَى كُلَّ مَسَاءٍ فِي سَاحَةِ ٱلْحَيِّ مَعَ أَصْدِقَائِي." },
          {
            type: "vocab", items: [
              { word: "غُرَابٌ", img: "crow.jpg" },
              { word: "غَدِيرٌ", img: "pond.jpg" },
              { word: "غَنَمٌ", img: "sheep.jpg" },
              { word: "غِلَالُ ٱلرَّبِيعِ", img: "spring_harvest.jpg" },
              { word: "رِيَاضَةُ ٱلْقَوْسِ", img: "archery.jpg" },
              { word: "غَيْمَةٌ", img: "cloud.jpg" },
            ]
          },
          { type: "exercise", text: "إِنَّهَا قِصَّةُ ٱلْغُرَابَيْنِ وَٱلْعَيْلَمِ.", img: "biligh_drawing.jpg" },
        ]
      },
      {
        lessonId: "6-5", title: "قَصِيدَةُ الرَّبِيعِ", letter: "🎵", image: "unit6_page70-71.jpg", items: [
          { type: "poem", text: "أَطَلَّ ٱلرَّبِيعُ ٱلْجَمِيلُ", text2: "وَحَلَّ وَفَضْلُ ٱلشِّتَاءِ مَضَى" },
          { type: "poem", text: "فَهَذِهِ ٱلطَّبِيعَةُ", text2: "عَرُوسٌ تَمِيسُ بِأَبْهَى ٱلْحُلَلْ" },
          { type: "poem", text: "صَفَا ٱلْجَوُّ وَٱلشَّمْسُ قَدْ أَشْرَقَتْ", text2: "وَطَابَ ٱلْهَوَاءُ بِهِ وَٱعْتَدَلْ" },
          { type: "poem", text: "فَهَيَّا إِلَى ٱلْحَقْلِ فِي نُزْهَةٍ", text2: "تُزِيلُ ٱلْعَنَاءَ وَتَشْفِي ٱلْعِلَلْ" },
        ]
      },
    ]
  },
  {
    unitId: "u7",
    title: "الوحدة السابعة: أَنِيسِي فِي عَالَمِ الْحَيَوَانَاتِ",
    emoji: "🦁",
    color: "#f97316",
    bg: "#fff7ed",
    lessons: [
      {
        lessonId: "7-1", title: "النَّصُّ 1 – حَرْفُ الثَّاء", letter: "ث", image: "unit7_page72.jpg", items: [
          { type: "reading", text: "تَنَكَّرَتْ تُرَايَا فِي هَيْئَةِ تِغْلَبٍ، وَوَثَبَتْ أَمَامَ غُرْفَةِ أَخِيهَا ثَامِرٍ." },
          { type: "reading", text: "رَدَّتِ ٱلْأُمُّ: لَا تَخَافِي! ثَامِرٌ يُعِدُّ تَمْثِيلِيَّةً مَعَ صَدِيقِهِ غَيْثٍ." },
          {
            type: "vocab", items: [
              { word: "ثُعْبَانٌ", img: "snake.jpg" },
              { word: "لُبْنَةٌ", img: "cheese.jpg" },
              { word: "عُثَّةٌ", img: "moth.jpg" },
              { word: "ثَلَاثُ دَجَاجَاتٍ", img: "three_hens.jpg" },
              { word: "مِنْثَارٌ", img: "feeder.jpg" },
              { word: "عُشٌّ", img: "nest.jpg" },
            ]
          },
          { type: "exercise", text: "لِبُثَيْنَةَ ثَلَاثُ دَجَاجَاتٍ. تَعْتَنِي بِهَا كُلَّ يَوْمٍ.", img: "bouthayna_hens.jpg" },
        ]
      },
      {
        lessonId: "7-2", title: "النَّصُّ 2 – حَرْفُ الظَّاء", letter: "ظ", image: "unit7_page74.jpg", items: [
          { type: "reading", text: "وَضَعَ حَافِظُ مِظَلَّةً فَوْقَ رَأْسِهِ وَخَرَجَ يَبْحَثُ عَنْ قِطَّتِهِ." },
          { type: "reading", text: "ظَلَّ يُنَادِي إِلَى أَنْ ظَهَرَتْ مُمْسِكَةً بِفَمِهَا قُطَيْطًا." },
          {
            type: "vocab", items: [
              { word: "ظُلَّةٌ", img: "shade.jpg" },
              { word: "ظَرْفٌ", img: "envelope.jpg" },
              { word: "عِظَامٌ", img: "bones.jpg" },
              { word: "ظَبْيٌ", img: "gazelle.jpg" },
              { word: "ظِلْفٌ", img: "hoof.jpg" },
              { word: "ظِلٌّ", img: "shadow.jpg" },
            ]
          },
          { type: "exercise", text: "ظَهَرَتْ عَلَى ٱلْحَائِطِ ظِلَالُ حَيَوَانَاتٍ.", img: "zafir_shadows.jpg" },
        ]
      },
      {
        lessonId: "7-3", title: "النَّصُّ 3 – حَرْفُ الذَّال", letter: "ذ", image: "unit7_page76.jpg", items: [
          { type: "reading", text: "بَحَثَ ٱلذِّئْبُ عَنْ غِذَاءٍ فِي ٱلْغَابَةِ، فَمَا وَجَدَ شَيْئًا." },
          { type: "reading", text: "تَوَجَّهَ إِلَى ضَيْعَةٍ يُمَنِّي نَفْسَهُ بِطَعَامٍ لَذِيذٍ." },
          {
            type: "vocab", items: [
              { word: "قُنْقُدٌ", img: "porcupine.jpg" },
              { word: "ذَيْلٌ", img: "tail.jpg" },
              { word: "ذُبَابَةٌ", img: "fly.jpg" },
              { word: "مِذْيَاعٌ", img: "radio.jpg" },
              { word: "ذَرَّةٌ", img: "corn.jpg" },
            ]
          },
          { type: "exercise", text: "طَارَدَتْ ذِكْرَى ٱلذُّبَابَةَ بِٱلْمِنْدِيلِ.", img: "dhikra_fly.jpg" },
        ]
      },
      {
        lessonId: "7-4", title: "النَّصُّ 4 – حَرْفُ الْهَاء", letter: "ه", image: "unit7_page78.jpg", items: [
          { type: "reading", text: "جَلَسْتُ بِجَانِبِ هَالَةَ قَرِيبًا مِنْ حَلْبَةِ ٱلسِّرْكِ." },
          { type: "reading", text: "كَانَ يُحَاوِلُ ٱلْقِيَامَ بِحَرَكَاتٍ بَهْلَوَانِيَّةٍ فَيَتَعَثَّرُ وَيَسْقُطُ." },
          {
            type: "vocab", items: [
              { word: "هُدْهُدٌ", img: "hoopoe.jpg" },
              { word: "مُهْرٌ", img: "foal.jpg" },
              { word: "هَمْسَةٌ", img: "whisper.jpg" },
              { word: "هَدِيَّةٌ", img: "gift.jpg" },
              { word: "هَوَاءٌ", img: "air.jpg" },
              { word: "هِزَّةٌ", img: "tremor.jpg" },
            ]
          },
          { type: "exercise", text: "وَثَبَ ٱلْفَهْدُ بِرَشَاقَةٍ وَمَرَقَ مِنَ ٱلطَّوْقِ ٱلنَّارِيِّ.", img: "trainer_leopard.jpg" },
        ]
      },
      {
        lessonId: "7-5", title: "قَصِيدَةُ الطَّاوُوسِ", letter: "🎵", image: "unit7_page81.jpg", items: [
          { type: "poem", text: "أَنْظُرْ إِلَى ٱلطَّاوُوسِ", text2: "فِي رِيشِهِ ٱلْبَدِيعِ" },
          { type: "poem", text: "يَخْتَالُ كَٱلْعَرُوسِ", text2: "فِي ثَوْبِهِ ٱلرَّفِيعِ" },
          { type: "poem", text: "أَلْوَانُهُ أَمْوَاجٌ", text2: "وَفَوْقَهُ قَوْسُ قُزَحَ" },
        ]
      },
    ]
  },
  {
    unitId: "u8",
    title: "الوحدة الثامنة: أَنِيسِي فِي عَالَمِ الْقِصَصِ",
    emoji: "📚",
    color: "#14b8a6",
    bg: "#f0fdfa",
    lessons: [
      {
        lessonId: "8-1", title: "النَّحْلَةُ وَٱلْفَرَاشَةُ", letter: "📖", image: "unit8_page82.jpg", items: [
          { type: "reading", text: "خَرَجَتْ فَرَاشَةٌ فِي يَوْمِ صَحْوٍ تَلْعَبُ بَيْنَ الزُّهُورِ." },
          { type: "reading", text: "مَرَّتْ بِٱلْفَرَاشَةِ نَحْلَةٌ فَضَمَّدَتْ جُرْحَهَا وَسَقَتْهَا مِنَ الْعَسَلِ فَبَرِئَتْ." },
          { type: "reading", text: "شَكَرَتِ الْفَرَاشَةُ النَّحْلَةَ وَطَارَتْ فَرِحَةً تَجُولُ بَيْنَ الزُّهُورِ." },
        ]
      },
      {
        lessonId: "8-2", title: "أَمِينٌ وَٱلطَّائِرُ", letter: "📖", image: "unit8_page83.jpg", items: [
          { type: "reading", text: "رَسَمَ أَمِينٌ غُرْفَةً فَسِيحَةً عَلَى جُدْرَانِهَا مَصَابِيحُ وَعَلَى أَرْضِهَا زُهُورٌ." },
          { type: "reading", text: "أَخَذَ أَمِينٌ مِمْحَاتَهُ وَفَتَحَ فِي الْجِدَارِ نَافِذَةً. اِبْتَهَجَ الطَّائِرُ وَانْطَلَقَ فِي الْفَضَاءِ." },
        ]
      },
      {
        lessonId: "8-3", title: "الْأَسَدُ وَالنَّمْلَةُ", letter: "📖", image: "unit8_page95.jpg", items: [
          { type: "reading", text: "كَانَتِ النَّمْلَةُ تَعْمَلُ فَسَمِعَتْ صَخَبًا. الْتَفَتَتْ فَإِذَا تَعْلَبٌ يَتَقَدَّمُ جَيْشًا مِنَ ٱلْحَيَوَانَاتِ." },
          { type: "reading", text: "دَخَلَتِ النَّمْلَةُ أُذُنَ الْأَسَدِ وَبَدَأَتْ تُدَغْدِغُهُ حَتَّى قَبِلَ شَرْطَهَا." },
          { type: "reading", text: "صَاحَ النَّمْلُ صَيْحَةَ الِانْتِصَارِ!" },
        ]
      },
      {
        lessonId: "8-4", title: "فَرْحَةُ الْعِيدِ", letter: "📖", image: "unit8_page103.jpg", items: [
          { type: "reading", text: "خَرَجَ أَطْفَالُ «الْقَرْيَةِ السَّعِيدَةِ» يَرْتَدُونَ مَلَابِسَ جَدِيدَةً." },
          { type: "reading", text: "قَرَّرُوا أَنْ يَتَقَاسَمُوا ٱلْفَرَحَ مَعَ جَمِيعِ ٱلْأَطْفَالِ فِي كُلِّ عِيدٍ." },
        ]
      },
      {
        lessonId: "8-5", title: "نَشِيدُ الْعُطْلَةِ", letter: "🎵", image: "unit8_page109.jpg", items: [
          { type: "poem", text: "أَقْبَلَ الصَّيْفُ ضَحُوكًا", text2: "وَانْقَضَى الْعَامُ جِهَادًا" },
          { type: "poem", text: "لِلرِّمَالِ الْبِيضِ", text2: "لِلْبَحْرِ الْجَمِيلِ" },
          { type: "poem", text: "يَا بَنِي الدَّرْسِ تَعَالَوْا", text2: "لِلْمَصِيفِ وَالْجَوِّ اللَّطِيفِ" },
        ]
      },
    ]
  },
];

// ============================================
// GRADE 1 - TAMARIN BOOK DATA
// ============================================
const grade1TamarinBook = {
  slug: "tamarin",
  title: "تمارين",
  titleAr: "تمارين",
  subtitle: "التمارين والأنشطة",
  emoji: "✏️",
  color: "#FF8C42",
  colorLight: "#FFF5EE",
  shadow: "#FF8C4240",
  progress: 30,
  totalLessons: 40,
  grade: 1,
  soundText: "تمارين، كتاب التمارين والأنشطة",
  cover: "/images/books/tamarin1-cover.jpg",
  category: "تمارين",
  language: "ar",
};

const grade1TamarinUnits = [
  {
    unitId: "tu1",
    title: "الْوَحْدَةُ 1: الْبَاءُ - اللَّامُ - الْمِيمُ - الرَّاءُ",
    emoji: "🖍️",
    color: "#ec4899",
    bg: "#fdf2f8",
    lessons: [
      {
        lessonId: "t1-l1", title: "تَمَارِينُ حَرْفِ الْبَاء", icon: "ب", items: [
          { type: "quiz", question: "أَرْسُمُ الْعَلَامَةَ x بِجَانِبِ الْجُمْلَةِ الصَّحِيحَةِ حَسَبَ النَّصِّ:", choices: ["وَقَفَتْ رِحَابُ أَمَامَ الْبَابِ", "وَقَفَتْ رِحَابُ قُرْبَ الْبَابِ .", "وَقَفَتْ رِحَابُ وَرَاءَ الْبَابِ ."], answer: "وَقَفَتْ رِحَابُ قُرْبَ الْبَابِ ." },
          { type: "match", question: "أَرْبُطُ الْقَوْلَ بِصَاحِبِهِ:", pairs: [{ left: "مَدْرَسَتُكَ جَمِيلَةٌ يَا رَبِيعُ !", right: "رِحَابُ" }, { left: "فِي مَدْرَسَتِي أَقْرَأُ وَ أَكْتُبُ وَ أَلْعَبُ.", right: "رَبِيعٌ" }] },
        ]
      },
      {
        lessonId: "t1-l2", title: "تَمَارِينُ حَرْفِ اللَّام", icon: "ل", items: [
          { type: "quiz", question: "أَرْسُمُ الْعَلَامَةَ x بَعْدَ الْجُمْلَةِ الَّتِي تُنَاسِبُ النَّصَّ:", choices: ["سَلَّمَ رَبِيعٌ عَلَى رِحَابَ", "سَلَّمَ مَالِكٌ عَلَى دَلَالَ.", "سَلَّمَ رَبِيعٌ عَلَى أَمِيرَةَ."], answer: "سَلَّمَ مَالِكٌ عَلَى دَلَالَ." },
          { type: "order", question: "أُكْمِلُ الْجُمْلَةَ بِمَا يُنَاسِبُ مِنَ الْبِطَاقَاتِ:", words: ["يُسَلِّمُ رَبِيعٌ عَلَى", "دَلَالَ", "أَمِيرَةَ", "فِي سَاحَةِ", "الْمَدْرَسَةِ"], correctOrder: "يُسَلِّمُ رَبِيعٌ عَلَى أَمِيرَةَ وَ دَلَالَ فِي سَاحَةِ الْمَدْرَسَةِ" },
        ]
      },
      {
        lessonId: "t1-l3", title: "تَمَارِينُ حَرْفِ الْمِيم", icon: "م", items: [
          { type: "quiz", question: "أَرْسُمُ الْعَلَامَةَ x بَعْدَ الْجُمْلَةِ الَّتِي تُنَاسِبُ النَّصَّ:", choices: ["اصْطَفَّ التَّلَامِيذُ قُرْبَ سَاحَةِ الْعَلَمِ .", "اصْطَفَّ التَّلَامِيذُ أَمَامَ بَابِ الْمَدْرَسَةِ .", "اصْطَفَّ التَّلَامِيذُ أَمَامَ الْقِسْمِ ."], answer: "اصْطَفَّ التَّلَامِيذُ أَمَامَ الْقِسْمِ ." },
          { type: "match", question: "حَسَبَ النَّصِّ. أَرْبُطُ:", pairs: [{ left: "ابْتَسَمَ", right: "الْمُعَلِّمَةُ" }, { left: "رَحَّبَ", right: "الْمُدِيرُ" }, { left: "اصْطَفَّ", right: "التَّلَامِيذُ" }] },
        ]
      },
      {
        lessonId: "t1-l4", title: "تَمَارِينُ حَرْفِ الرَّاء", icon: "ر", items: [
          { type: "quiz", question: "حَسَبَ النَّصِّ أُرَتِّبُ:", choices: ["رَدَّدَ التَّلَامِيذُ الْأُنْشُودَةَ .", "أَنْشَدَ التَّلَامِيذُ حَوْلَ الْعَلَمِ .", "وَقَفَ رَبِيعٌ قُرْبَ السَّبُّورَةِ ."], answer: "أَنْشَدَ التَّلَامِيذُ حَوْلَ الْعَلَمِ ." },
          { type: "match", question: "أَرْبُطُ:", pairs: [{ left: "أَنْشَدَ رَبِيعٌ", right: "فِي الْقِسْمِ" }, { left: "أَنْشَدَ التَّلَامِيذُ", right: "حَوْلَ الْعَلَمِ" }] },
        ]
      },
      {
        lessonId: "t1-r1", title: "حَصِيلَةُ الْوَحْدَةِ 1", icon: "📝", items: [
          { type: "quiz", question: "أُلَوِّنُ قُرْصَ الْجُمْلَةِ الْمُنَاسِبَةِ لِلنَّصِ:", choices: ["رَسَمَتْ أَمِيرَةُ بَابَ الْمَدْرَسَةِ.", "رَسَمَتْ أَمِيرَةُ سَيَّارَةَ سِبَاقٍ.", "رَسَمَتْ أَمِيرَةُ عَلَمَ بِلَادِنَا."], answer: "رَسَمَتْ أَمِيرَةُ عَلَمَ بِلَادِنَا." },
        ]
      },
    ]
  },
  {
    unitId: "tu2",
    title: "الْوَحْدَةُ 2: الدَّالُ - السِّينُ - الْكَافُ - النُّونُ",
    emoji: "🎨",
    color: "#8b5cf6",
    bg: "#f5f3ff",
    lessons: [
      {
        lessonId: "t2-l1", title: "تَمَارِينُ حَرْفِ الدَّال", icon: "د", items: [
          { type: "quiz", question: "أَرْسُمُ الْعَلَامَةَ x بَعْدَ الْجُمْلَةِ الَّتِي تُنَاسِبُ النَّصَّ:", choices: ["دَخَلَ مُرَادٌ دَارَ صَدِيقِهِ أَحْمَدَ .", "دَخَلَ أَحْمَدُ دَارَ صَدِيقِهِ مُرَادٍ ."], answer: "دَخَلَ أَحْمَدُ دَارَ صَدِيقِهِ مُرَادٍ ." },
          { type: "order", question: "أُرَتِّبُ الْكَلِمَاتِ لِأَحْصُلَ عَلَى جُمْلَةٍ تُنَاسِبُ الْمَشْهَدَ:", words: ["مِنْ", "اقْتَرَبَ", "أَصْحَابِهِ", "أَحْمَدُ"], correctOrder: "اقْتَرَبَ أَحْمَدُ مِنْ أَصْحَابِهِ" },
        ]
      },
      {
        lessonId: "t2-l2", title: "تَمَارِينُ حَرْفِ السِّين", icon: "س", items: [
          { type: "quiz", question: "أَكْتُبُ (نَعَمْ) أَوْ (لَا) بَعْدَ كُلِّ جُمْلَةٍ:", choices: ["أَسْرَعَ مُرَادٌ مُبْتَسِمًا.", "أَسْرَعَ مُرَادٌ مُسَلِّمًا."], answer: "أَسْرَعَ مُرَادٌ مُسَلِّمًا." },
          { type: "order", question: "أُكْمِلُ الْجُمْلَةَ بِمَا يُنَاسِبُ:", words: ["الْبُسْتَانِ", "تَسَابَقَ", "سَمِيرٌ", "وَ", "فِي", "سَمَرُ"], correctOrder: "تَسَابَقَ سَمِيرٌ وَ سَمَرُ فِي الْبُسْتَانِ" },
        ]
      },
      {
        lessonId: "t2-l3", title: "تَمَارِينُ حَرْفِ الْكَاف", icon: "ك", items: [
          { type: "quiz", question: "أَرْسُمُ الْعَلَامَةَ x بَعْدَ الْقَوْلِ الَّذِي جَاءَ فِي النَّصِّ:", choices: ["خِفْتَ مِنْ دِيكِ جَدَّتِي ؟ !", "خِفْتَ مِنْ كَلْبِ جَدَّتِي ؟ !"], answer: "خِفْتَ مِنْ دِيكِ جَدَّتِي ؟ !" },
        ]
      },
      {
        lessonId: "t2-l4", title: "تَمَارِينُ حَرْفِ النُّون", icon: "ن", items: [
          { type: "quiz", question: "أَرْسُمُ الْعَلَامَةَ x بَعْدَ الْجُمْلَةِ الَّتِي تُوَافِقُ النَّصَّ:", choices: ["نَظَرَتْ الْجَدَّةُ إِلَى فِنَاءِ الْمَنْزِلِ بِإِعْجَابٍ.", "نَظَرَ أَحْمَدُ إِلَى فِنَاءِ الْمَنْزِلِ بِإِعْجَابٍ."], answer: "نَظَرَتْ الْجَدَّةُ إِلَى فِنَاءِ الْمَنْزِلِ بِإِعْجَابٍ." },
          { type: "match", question: "أَرْبُطُ الْمَكَانَ بِمَا يُوجَدُ فِيهِ حَسَبَ النَّصِّ:", pairs: [{ left: "فِي رُكْنٍ مِنَ الْفِنَاءِ", right: "شَجَرَةُ لَيْمُونٍ" }, { left: "وَسَطَ الْفِنَاءِ", right: "شُجَيْرَةُ وَرْدٍ" }, { left: "بِكُلِّ شُبَّاكٍ", right: "أَصِيصُ قَرَنْفُلٍ" }] },
        ]
      },
      {
        lessonId: "t2-r1", title: "حَصِيلَةُ الْوَحْدَةِ 2", icon: "📝", items: [
          { type: "quiz", question: "أُلَوِّنُ الْبِطَاقَةَ الَّتِي تُنَاسِبُ النَّصَّ:", choices: ["رَكِبَ أَحْمَدُ السَّيَّارَةَ .", "شَكَرَ أَحْمَدُ صَدِيقَهُ.", "وَدَّعَ أَحْمَدُ صَدِيقَهُ."], answer: "وَدَّعَ أَحْمَدُ صَدِيقَهُ." },
        ]
      },
    ]
  },
];

// ============================================
// GRADE 2 - BOOKS DATA
// ============================================
const grade2Books = [
  {
    slug: "qiraa-2",
    title: "قِرَاءَة",
    titleAr: "قِرَاءَة",
    subtitle: "القراءة والكتابة",
    emoji: "📖",
    color: "#FF6B9D",
    colorLight: "#FFF0F6",
    shadow: "#FF6B9D40",
    progress: 55,
    totalLessons: 16,
    grade: 2,
    soundText: "قِراءة، كتاب القراءة للسنة الثانية",
    cover: "/images/books/qiraa2-cover.jpg",
    category: "لغة عربية",
    language: "ar",
  },
  {
    slug: "tamarin-2",
    title: "تمارين",
    titleAr: "تمارين",
    subtitle: "التمارين والأنشطة",
    emoji: "✏️",
    color: "#FF8C42",
    colorLight: "#FFF5EE",
    shadow: "#FF8C4240",
    progress: 40,
    totalLessons: 14,
    grade: 2,
    soundText: "تمارين، كتاب التمارين للسنة الثانية",
    cover: "/images/books/tamarin2-cover.jpg",
    category: "تمارين",
    language: "ar",
  },
  {
    slug: "riadiyat-2",
    title: "رياضيات",
    titleAr: "رياضيات",
    subtitle: "الأرقام والحساب",
    emoji: "🔢",
    color: "#6BCB77",
    colorLight: "#F0FFF2",
    shadow: "#6BCB7740",
    progress: 70,
    totalLessons: 15,
    grade: 2,
    soundText: "رياضيات، كتاب الرياضيات للسنة الثانية",
    cover: "/images/books/riadiyat2-cover.jpg",
    category: "رياضيات",
    language: "ar",
  },
];

// ============================================
// GRADE 3 - BOOKS DATA
// ============================================
const grade3Books = [
  {
    slug: "qiraa-3",
    title: "قِرَاءَة",
    titleAr: "قِرَاءَة",
    subtitle: "القراءة والنصوص الأدبية",
    emoji: "📖",
    color: "#2563EB",
    colorLight: "#EFF6FF",
    shadow: "#BFDBFE",
    progress: 60,
    totalLessons: 20,
    grade: 3,
    soundText: "قِراءة، كتاب القراءة للسنة الثالثة",
    cover: "/images/books/qiraa3-cover.jpg",
    category: "لغة عربية",
    language: "ar",
  },
  {
    slug: "tamarin-3",
    title: "تمارين",
    titleAr: "تمارين",
    subtitle: "التمارين والتطبيقات",
    emoji: "✏️",
    color: "#059669",
    colorLight: "#ECFDF5",
    shadow: "#A7F3D0",
    progress: 35,
    totalLessons: 18,
    grade: 3,
    soundText: "تمارين، كتاب التمارين للسنة الثالثة",
    cover: "/images/books/tamarin3-cover.jpg",
    category: "تمارين",
    language: "ar",
  },
  {
    slug: "hseb-i9adh-3",
    title: "حساب وإيقاظ",
    titleAr: "حساب وإيقاظ",
    subtitle: "الرياضيات والعلوم",
    emoji: "🔢",
    color: "#D97706",
    colorLight: "#FFFBEB",
    shadow: "#FDE68A",
    progress: 75,
    totalLessons: 22,
    grade: 3,
    soundText: "حساب وإيقاظ، كتاب الرياضيات والعلوم للسنة الثالثة",
    cover: "/images/books/hseb-i9adh3-cover.jpg",
    category: "رياضيات وعلوم",
    language: "ar",
  },
  {
    slug: "francais-3",
    title: "Français",
    titleAr: "Français",
    subtitle: "Lecture & expression écrite",
    emoji: "🇫🇷",
    color: "#7C3AED",
    colorLight: "#F5F3FF",
    shadow: "#DDD6FE",
    progress: 45,
    totalLessons: 16,
    grade: 3,
    soundText: "Français, livre de français pour la troisième année",
    cover: "/images/books/francais3-cover.jpg",
    category: "Français",
    language: "fr",
  },
];

// ============================================
// SEEDING FUNCTION
// ============================================
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const bookRepo = app.get<Repository<Book>>(getRepositoryToken(Book));
  const unitRepo = app.get<Repository<Unit>>(getRepositoryToken(Unit));
  const lessonRepo = app.get<Repository<Lesson>>(getRepositoryToken(Lesson));
  const contentBlockRepo = app.get<Repository<ContentBlock>>(getRepositoryToken(ContentBlock));

  console.log('🌱 Starting database seeding...');

  // Check encoding
  if ("اختبار".length !== 5) {
    console.warn('\n⚠️ WARNING: Potential Encoding Issue Detected!');
    console.warn('Arabic text might be corrupted during seeding.');
    console.warn('Please run: chcp 65001 (on Windows) before seeding.\n');
  }

  // Clear existing data in correct order (child tables first)
  console.log('🗑️ Clearing existing data...');
  // Use query to truncate with CASCADE
  const dataSource = app.get(getRepositoryToken(Book)).manager.connection;

  // Check if Qiraa book already exists
  const existingQiraa = await bookRepo.findOne({ where: { slug: 'qiraa' } });
  let qiraaBook = existingQiraa;

  if (existingQiraa) {
    console.log('🗑️ Existing Qiraa book found - deleting old units for clean re-seed...');
    // Delete only Qiraa units (cascade will take care of lessons)
    await unitRepo.delete({ bookId: existingQiraa.id });
  }

  // Truncate commented out to preserve Tamarin book
  // await dataSource.query('TRUNCATE TABLE content_blocks CASCADE');
  // await dataSource.query('TRUNCATE TABLE lessons CASCADE');
  // await dataSource.query('TRUNCATE TABLE units CASCADE');
  // await dataSource.query('TRUNCATE TABLE books CASCADE');

  // Seed Grade 1 Qiraa Book
  console.log('📚 Seeding Grade 1 Qiraa Book...');
  if (!qiraaBook) {
    qiraaBook = await bookRepo.save(grade1QiraaBook);
    console.log('✅ Grade 1 Qiraa Book created!');
  } else {
    console.log('ℹ️ Using existing Grade 1 Qiraa Book (ID:', qiraaBook.id, ')');
  }

  for (let uIndex = 0; uIndex < grade1QiraaUnits.length; uIndex++) {
    const unitData = grade1QiraaUnits[uIndex];
    const { lessons, ...unitInfo } = unitData;

    const unit = await unitRepo.save({
      ...unitInfo,
      orderIndex: uIndex,
      bookId: qiraaBook.id,
    });

    for (let lIndex = 0; lIndex < lessons.length; lIndex++) {
      const lessonData = lessons[lIndex];
      const { items, ...lessonInfo } = lessonData;

      const lesson = await lessonRepo.save({
        ...lessonInfo,
        orderIndex: lIndex,
        unitId: unit.id,
      });

      for (let iIndex = 0; iIndex < items.length; iIndex++) {
        const item = items[iIndex];
        await contentBlockRepo.save({
          ...item,
          orderIndex: iIndex,
          lessonId: lesson.id,
        });
      }
    }
  }

  // Seed Grade 1 Tamarin Book
  console.log('✏️ Seeding Grade 1 Tamarin Book...');
  const existingTamarin = await bookRepo.findOne({ where: { slug: 'tamarin' } });
  let tamarinBook;
  if (!existingTamarin) {
    tamarinBook = await bookRepo.save(grade1TamarinBook);
    console.log('✅ Grade 1 Tamarin Book created!');
  } else {
    tamarinBook = existingTamarin;
    console.log('ℹ️ Using existing Grade 1 Tamarin Book (ID:', tamarinBook.id, ')');
  }

  for (let uIndex = 0; uIndex < grade1TamarinUnits.length; uIndex++) {
    const unitData = grade1TamarinUnits[uIndex];
    const { lessons, ...unitInfo } = unitData;

    const unit = await unitRepo.save({
      ...unitInfo,
      orderIndex: uIndex,
      bookId: tamarinBook.id,
    });

    for (let lIndex = 0; lIndex < lessons.length; lIndex++) {
      const lessonData = lessons[lIndex];
      const { items, ...lessonInfo } = lessonData;

      const lesson = await lessonRepo.save({
        ...lessonInfo,
        orderIndex: lIndex,
        unitId: unit.id,
      });

      if (items) {
        for (let iIndex = 0; iIndex < items.length; iIndex++) {
          const item = items[iIndex];
          await contentBlockRepo.save({
            ...item,
            orderIndex: iIndex,
            lessonId: lesson.id,
          });
        }
      }
    }
  }

  // ============================================
  // GRADE 2 - QIRAA BOOK CONTENT
  // NOTE: Content is seeded via seed-qiraa-grade2.ts
  // This section just registers the book metadata
  // ============================================
  console.log('📚 Grade 2 Qiraa Book already exists (ID: 31)');
  console.log('   Content seeded via seed-qiraa-grade2.ts');

  // Skip seeding Grade 2 Tamarin and Math (placeholder only)
  console.log('⏭️ Skipping Grade 2 Tamarin Book (placeholder only)...');
  console.log('⏭️ Skipping Grade 2 Math Book (placeholder only)...');

  // ============================================
  // GRADE 3 - QIRAA BOOK CONTENT
  // ============================================
  console.log('📚 Seeding Grade 3 Qiraa Book with content...');
  let qiraa3Book = await bookRepo.findOne({ where: { slug: grade3Books[0].slug } });
  if (!qiraa3Book) {
    qiraa3Book = await bookRepo.save(grade3Books[0]);
  }

  const grade3QiraaUnits = [
    {
      unitId: "u1",
      title: "عَالَمُ ٱلْمَعْرِفَةِ",
      emoji: "🌍",
      color: "#2563eb",
      bg: "#eff6ff",
      lessons: [
        {
          lessonId: "1-1", title: "ٱلْمَكْتَبَةُ", letter: "", image: "", items: [
            { type: "reading", text: "ٱلْمَكْتَبَةُ مَكَانٌ عَظِيمٌ، فِيهَا كُتُبٌ كَثِيرَةٌ تُعَدُّ أَفْضَلَ صَدِيقٍ لِلْإِنْسَانِ." },
            { type: "question", text: "مَا فَائِدَةُ ٱلْمَكْتَبَةِ؟" },
            { type: "question", text: "لِمَاذَا نَقُولُ إِنَّ ٱلْكِتَابَ أَفْضَلُ صَدِيقٍ؟" },
          ]
        },
        {
          lessonId: "1-2", title: "رِحْلَتِي إِلَى ٱلْمَتْحَفِ", letter: "", image: "", items: [
            { type: "reading", text: "زُرْتُ ٱلْمَتْحَفَ مَعَ أَصْحَابِي، وَشَاهَدْنَا آثَارًا قَدِيمَةً وَتُحَفًا نَادِرَةً." },
            { type: "question", text: "مَاذَا شَاهَدْتَ فِي ٱلْمَتْحَفِ؟" },
            { type: "exercise", text: "ٱكْتُبْ عَنْ رِحْلَةٍ قُمْتَ بِهَا" },
          ]
        },
        {
          lessonId: "1-3", title: "عَالَمُ ٱلتِّلْفَازِ", letter: "", image: "", items: [
            { type: "reading", text: "يُعَدُّ ٱلتِّلْفَازُ مِنْ أَهَمِّ وَسَائِلِ ٱلْإِعْلَامِ، يُقَدِّمُ مَعْلُومَاتٍ مُفِيدَةً وَمُسَلِّيَةً." },
            { type: "question", text: "مَا هِيَ فَوَائِدُ ٱلتِّلْفَازِ؟" },
            { type: "question", text: "كَيْفَ نَسْتَفِيدُ مِنَ ٱلتِّلْفَازِ فِي ٱلتَّعَلُّمِ؟" },
          ]
        },
      ]
    },
    {
      unitId: "u2",
      title: "وَطَنِي ٱلْحَبِيبُ",
      emoji: "🇩🇿",
      color: "#059669",
      bg: "#ecfdf5",
      lessons: [
        {
          lessonId: "2-1", title: "تُونِسُ ٱلْحَبِيبَةُ", letter: "", image: "", items: [
            { type: "reading", text: "تُونِسُ بَلَدٌ جَمِيلٌ، يَتَمَيَّزُ بِطَبِيعَتِهِ ٱلْخَلَّابَةِ وَآثَارِهِ ٱلْعَرِيقَةِ." },
            { type: "question", text: "مَا هِيَ مَمَازِقُ تُونِسَ؟" },
            { type: "exercise", text: "ٱذْكُرْ ثَلَاثَةَ أَمَاكِنَ سِيَاحِيَّةٍ فِي تُونِسَ" },
          ]
        },
        {
          lessonId: "2-2", title: "ثَوْرَةُ ٱلْجَزَائِرِ", letter: "", image: "", items: [
            { type: "reading", text: "ثَوْرَةُ ٱلْجَزَائِرِ مِنْ أَعْظَمِ ٱلثَّوَرَاتِ فِي تَارِيخِنَا، قَادَهَا أَبْطَالٌ شُجْعَانٌ." },
            { type: "question", text: "مَتَى كَانَتْ ثَوْرَةُ ٱلْجَزَائِرِ؟" },
            { type: "question", text: "مَنْ هُوَ بُوْمَدْيَنُ؟" },
          ]
        },
      ]
    },
  ];

  for (let uIndex = 0; uIndex < grade3QiraaUnits.length; uIndex++) {
    const unitData = grade3QiraaUnits[uIndex];
    const { lessons, ...unitInfo } = unitData;

    const unit = await unitRepo.save({
      ...unitInfo,
      orderIndex: uIndex,
      bookId: qiraa3Book.id,
    });

    for (let lIndex = 0; lIndex < lessons.length; lIndex++) {
      const lessonData = lessons[lIndex];
      const { items, ...lessonInfo } = lessonData;

      const lesson = await lessonRepo.save({
        ...lessonInfo,
        orderIndex: lIndex,
        unitId: unit.id,
      });

      if (items) {
        for (let iIndex = 0; iIndex < items.length; iIndex++) {
          const item = items[iIndex];
          await contentBlockRepo.save({
            ...item,
            orderIndex: iIndex,
            lessonId: lesson.id,
          });
        }
      }
    }
  }

  // Seed Grade 3 Tamarin Book (placeholder - no content yet)
  console.log('✏️ Seeding Grade 3 Tamarin Book...');
  const existingTamarin3 = await bookRepo.findOne({ where: { slug: grade3Books[1].slug } });
  if (!existingTamarin3) {
    await bookRepo.save(grade3Books[1]);
  }

  // ============================================
  // GRADE 2 - QIRAA BOOK DATA (from seed-qiraa-grade2.ts)
  // ============================================
  const grade2QiraaBook = {
    slug: "qiraa-2",
    title: "كتاب القراءة - السنة الثانية",
    titleAr: "كتاب القراءة - السنة الثانية من التعليم الأساسي",
    subtitle: "النصوص القرائية والأنشطة",
    emoji: "📖",
    color: "#6366f1",
    colorLight: "#eef2ff",
    shadow: "#6366f140",
    progress: 0,
    totalLessons: 59,
    grade: 2,
    soundText: "قراءة، كتاب القراءة للسنة الثانية",
    cover: "/images/books/qiraa2-cover.jpg",
    category: "لغة عربية",
    language: "ar",
  };

  const grade2TamarinBook = {
    slug: "tamarin-2",
    title: "كتاب التمارين - السنة الثانية",
    titleAr: "كتاب التمارين - السنة الثانية",
    subtitle: "تمارين وتطبيقات",
    emoji: "📝",
    color: "#3b82f6",
    colorLight: "#eff6ff",
    shadow: "#3b82f640",
    progress: 0,
    totalLessons: 15,
    grade: 2,
    soundText: "كتاب التمارين، السنة الثانية",
    cover: "/images/books/tamarin2-cover.jpg",
    category: "تمارين",
    language: "ar",
  };

  // Seed Grade 2 Qiraa Book
  console.log('📚 Seeding Grade 2 Qiraa Book...');
  const existingGrade2Qiraa = await bookRepo.findOne({ where: { slug: 'qiraa-2' } });
  if (!existingGrade2Qiraa) {
    await bookRepo.save(grade2QiraaBook);
    console.log('✅ Grade 2 Qiraa Book created successfully!');
  } else {
    console.log('ℹ️ Using existing Grade 2 Qiraa Book (ID:', existingGrade2Qiraa.id, ')');
  }

  // Seed Grade 3 Math Book (placeholder - no content yet)
  console.log('🔢 Seeding Grade 3 Math Book...');
  const existingMath3 = await bookRepo.findOne({ where: { slug: grade3Books[2].slug } });
  if (!existingMath3) {
    await bookRepo.save(grade3Books[2]);
  }

  // Seed Grade 3 French Book (placeholder - no content yet)
  console.log('🇫🇷 Seeding Grade 3 French Book...');
  const existingFrench3 = await bookRepo.findOne({ where: { slug: grade3Books[3].slug } });
  if (!existingFrench3) {
    await bookRepo.save(grade3Books[3]);
  }

  // Seed Grade 2 Tamarin Book
  console.log('📝 Seeding Grade 2 Tamarin Book...');
  const existingTamarin2 = await bookRepo.findOne({ where: { slug: 'tamarin-2' } });
  let tamarin2Id: number;
  if (!existingTamarin2) {
    const savedTamarin2 = await bookRepo.save(grade2TamarinBook);
    tamarin2Id = savedTamarin2.id;
    console.log('✅ Grade 2 Tamarin Book created successfully!');
  } else {
    tamarin2Id = existingTamarin2.id;
    console.log('ℹ️ Using existing Grade 2 Tamarin Book');
  }

  for (let uIndex = 0; uIndex < grade2TamarinData.length; uIndex++) {
    const unitData = grade2TamarinData[uIndex];
    const { lessons, ...unitInfo } = unitData;
    const unit = await unitRepo.save({
      ...unitInfo,
      orderIndex: uIndex,
      bookId: tamarin2Id,
    });

    for (let lIndex = 0; lIndex < lessons.length; lIndex++) {
      const lessonData = lessons[lIndex];
      const { exercises, items, ...lessonInfo } = lessonData;
      const lesson = await lessonRepo.save({
        ...lessonInfo,
        orderIndex: lIndex,
        unitId: unit.id,
      });

      const blocks = exercises || items;
      if (blocks) {
        for (let bIndex = 0; bIndex < blocks.length; bIndex++) {
          await contentBlockRepo.save({
            ...blocks[bIndex],
            orderIndex: bIndex,
            lessonId: lesson.id,
          });
        }
      }
    }
  }

  console.log('✅ Database seeding completed!');
  console.log(`📊 Summary:`);
  console.log(`   - Books: ${await bookRepo.count()}`);
  console.log(`   - Units: ${await unitRepo.count()}`);
  console.log(`   - Lessons: ${await lessonRepo.count()}`);
  console.log(`   - Content Blocks: ${await contentBlockRepo.count()}`);

  await app.close();
}

bootstrap().catch((error) => {
  console.error('❌ Seeding failed:', error);
  process.exit(1);
});