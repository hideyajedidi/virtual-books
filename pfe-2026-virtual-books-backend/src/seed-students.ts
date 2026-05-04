import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CurriculumProgress } from './progress/curriculum-progress.entity';
import { LearningSession, TimeOfDay } from './sessions/learning-session.entity';

const UNITS = [
  'الوحدة الأولى: الأسرة',
  'الوحدة الثانية: المدرسة',
  'الوحدة الثالثة: الطبيعة',
  'الوحدة الرابعة: الأرقام',
  'الوحدة الخامسة: الألوان',
];

const LESSONS: Record<string, string[]> = {
  'الوحدة الأولى: الأسرة':   ['الأب والأم', 'الإخوة والأخوات', 'البيت'],
  'الوحدة الثانية: المدرسة': ['الفصل الدراسي', 'الأدوات المدرسية', 'المعلم'],
  'الوحدة الثالثة: الطبيعة': ['الفصول الأربعة', 'الحيوانات', 'النباتات'],
  'الوحدة الرابعة: الأرقام': ['الأعداد 1-10', 'الجمع البسيط', 'الطرح البسيط'],
  'الوحدة الخامسة: الألوان': ['الألوان الأساسية', 'الأشكال الهندسية'],
};

const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
const TIMES = [TimeOfDay.MORNING, TimeOfDay.AFTER_SCHOOL, TimeOfDay.EVENING];

// 8 élèves avec des niveaux variés
const STUDENTS = [
  { id: 1,  completionRates: [95, 88, 72, 60, 45] },
  { id: 2,  completionRates: [100, 95, 90, 85, 70] },
  { id: 3,  completionRates: [60, 45, 30, 20, 10] },
  { id: 4,  completionRates: [80, 75, 65, 50, 35] },
  { id: 5,  completionRates: [100, 100, 95, 90, 80] },
  { id: 6,  completionRates: [40, 30, 20, 10, 0]  },
  { id: 7,  completionRates: [70, 65, 55, 40, 25] },
  { id: 8,  completionRates: [85, 80, 70, 60, 50] },
];

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const progressRepo = app.get(getRepositoryToken(CurriculumProgress));
  const sessionRepo  = app.get(getRepositoryToken(LearningSession));

  // Wipe existing test data
  await progressRepo.query('DELETE FROM curriculum_progress');
  await sessionRepo.query('DELETE FROM learning_sessions');

  for (const student of STUDENTS) {
    // Insert curriculum_progress per unit
    for (let i = 0; i < UNITS.length; i++) {
      const unit = UNITS[i];
      const rate = student.completionRates[i];
      const totalLessons = LESSONS[unit].length;
      const lessonsCompleted = Math.round((rate / 100) * totalLessons);

      await progressRepo.save(progressRepo.create({
        educapStudentId: student.id,
        unitTitle: unit,
        unitCompletionRate: rate,
        lessonsCompleted,
        totalLessons,
        firstAccessedAt: new Date('2026-01-15'),
        lastAccessedAt: rate > 0 ? new Date(`2026-0${Math.min(i + 2, 9)}-${10 + student.id}`) : null,
      }));

      // Insert learning sessions for completed lessons
      for (let j = 0; j < lessonsCompleted; j++) {
        const lesson = LESSONS[unit][j];
        const stars = rate >= 80 ? 3 : rate >= 50 ? 2 : 1;
        await sessionRepo.save(sessionRepo.create({
          educapStudentId: student.id,
          unitTitle: unit,
          lessonTitle: lesson,
          itemsCompleted: Math.floor(Math.random() * 5) + 3,
          totalItems: 8,
          audioPlays: Math.floor(Math.random() * 4),
          starsEarned: stars,
          dayOfWeek: DAYS[(student.id + j) % DAYS.length],
          timeOfDay: TIMES[(student.id + j) % TIMES.length],
          endedAt: new Date(),
        }));
      }
    }
    console.log(`✅ Élève #${student.id} — ${student.completionRates.join('%, ')}%`);
  }

  console.log('\n✅ Seed terminé — 8 élèves avec données de progression');
  await app.close();
}
bootstrap();
