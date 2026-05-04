import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CurriculumProgress } from '../progress/curriculum-progress.entity';
import { LearningSession } from '../sessions/learning-session.entity';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(CurriculumProgress)
    private progressRepo: Repository<CurriculumProgress>,
    @InjectRepository(LearningSession)
    private sessionRepo: Repository<LearningSession>,
  ) {}

  // Liste tous les élèves distincts avec stats globales
  async getStudentsList() {
    const progRows = await this.progressRepo
      .createQueryBuilder('p')
      .select('p.educapStudentId', 'studentId')
      .addSelect('AVG(p.unitCompletionRate)', 'avgCompletion')
      .addSelect('SUM(p.lessonsCompleted)', 'totalLessonsCompleted')
      .addSelect('SUM(p.totalLessons)', 'totalLessons')
      .addSelect('MAX(p.lastAccessedAt)', 'lastActive')
      .groupBy('p.educapStudentId')
      .getRawMany();

    const sessRows = await this.sessionRepo
      .createQueryBuilder('s')
      .select('s.educapStudentId', 'studentId')
      .addSelect('SUM(s.starsEarned)', 'totalStars')
      .addSelect('COUNT(s.id)', 'totalSessions')
      .groupBy('s.educapStudentId')
      .getRawMany();

    const sessMap = new Map(sessRows.map(r => [Number(r.studentId), r]));

    return progRows.map(p => {
      const s = sessMap.get(Number(p.studentId)) || {};
      return {
        studentId: Number(p.studentId),
        avgCompletion: Math.round(Number(p.avgCompletion) || 0),
        totalLessonsCompleted: Number(p.totalLessonsCompleted) || 0,
        totalLessons: Number(p.totalLessons) || 0,
        lastActive: p.lastActive,
        totalStars: Number((s as any).totalStars) || 0,
        totalSessions: Number((s as any).totalSessions) || 0,
      };
    });
  }

  // Détail d'un élève : progression par unité + sessions récentes
  async getStudentDetail(studentId: number) {
    const [progress, sessions] = await Promise.all([
      this.progressRepo.find({ where: { educapStudentId: studentId } }),
      this.sessionRepo.find({
        where: { educapStudentId: studentId },
        order: { startedAt: 'DESC' },
        take: 20,
      }),
    ]);
    return { studentId, progress, sessions };
  }

  // Save a learning session
  async saveSession(studentId: number, dto: {
    unitTitle: string;
    lessonTitle: string;
    itemsCompleted: number;
    totalItems: number;
    starsEarned: number;
    audioPlays?: number;
  }) {
    const now = new Date();
    const hour = now.getHours();
    const timeOfDay = hour < 12 ? 'MORNING' : hour < 17 ? 'AFTER_SCHOOL' : hour < 21 ? 'EVENING' : 'LATE_NIGHT';
    const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const session = this.sessionRepo.create({
      educapStudentId: studentId,
      unitTitle: dto.unitTitle,
      lessonTitle: dto.lessonTitle,
      itemsCompleted: dto.itemsCompleted,
      totalItems: dto.totalItems,
      starsEarned: dto.starsEarned,
      audioPlays: dto.audioPlays || 0,
      dayOfWeek: days[now.getDay()],
      timeOfDay: timeOfDay as any,
      endedAt: now,
    });
    return this.sessionRepo.save(session);
  }

  // Upsert unit progress
  async saveProgress(studentId: number, dto: {
    unitTitle: string;
    lessonsCompleted: number;
    totalLessons: number;
  }) {
    let prog = await this.progressRepo.findOne({
      where: { educapStudentId: studentId, unitTitle: dto.unitTitle }
    });
    const rate = dto.totalLessons > 0
      ? Math.round((dto.lessonsCompleted / dto.totalLessons) * 100)
      : 0;
    const today = new Date();
    if (!prog) {
      prog = this.progressRepo.create({
        educapStudentId: studentId,
        unitTitle: dto.unitTitle,
        lessonsCompleted: dto.lessonsCompleted,
        totalLessons: dto.totalLessons,
        unitCompletionRate: rate,
        firstAccessedAt: today,
        lastAccessedAt: today,
      });
    } else {
      prog.lessonsCompleted = Math.max(prog.lessonsCompleted, dto.lessonsCompleted);
      prog.totalLessons = dto.totalLessons;
      prog.unitCompletionRate = Math.round((prog.lessonsCompleted / prog.totalLessons) * 100);
      prog.lastAccessedAt = today;
    }
    return this.progressRepo.save(prog);
  }
}
