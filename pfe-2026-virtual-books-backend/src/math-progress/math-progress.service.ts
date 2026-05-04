import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MathProgress } from './math-progress.entity';

@Injectable()
export class MathProgressService {
  constructor(
    @InjectRepository(MathProgress)
    private readonly repo: Repository<MathProgress>,
  ) {}

  async getProgress(studentId: string, lessonId?: string) {
    const where: any = { studentId };
    if (lessonId) where.lessonId = lessonId;
    return this.repo.find({ where, order: { updatedAt: 'DESC' } });
  }

  async recordAnswer(dto: {
    studentId?: string;
    lessonId: string;
    correct: boolean;
    timeSpentSeconds?: number;
  }) {
    const studentId = dto.studentId || 'anonymous';
    let progress = await this.repo.findOne({ where: { studentId, lessonId: dto.lessonId } });

    if (!progress) {
      progress = this.repo.create({ studentId, lessonId: dto.lessonId, level: 'normal' });
    }

    progress.attempts++;
    if (dto.correct) progress.correct++;
    else progress.errors++;
    if (dto.timeSpentSeconds) progress.timeSpentSeconds += dto.timeSpentSeconds;

    // Adaptive level logic
    const accuracy = progress.attempts > 0 ? progress.correct / progress.attempts : 0;
    if (progress.attempts >= 5) {
      if (accuracy >= 0.9) progress.level = 'hard';
      else if (accuracy <= 0.5) progress.level = 'easy';
      else progress.level = 'normal';
    }

    // Mark completed when 3 correct answers
    if (progress.correct >= 3) progress.completed = true;

    return this.repo.save(progress);
  }

  async getStats(studentId: string) {
    const all = await this.repo.find({ where: { studentId: studentId || 'anonymous' } });
    const completed = all.filter(p => p.completed).length;
    const totalCorrect = all.reduce((s, p) => s + p.correct, 0);
    const totalErrors = all.reduce((s, p) => s + p.errors, 0);
    const totalTime = all.reduce((s, p) => s + p.timeSpentSeconds, 0);
    return { completed, totalCorrect, totalErrors, totalTime, lessons: all.length };
  }
}
