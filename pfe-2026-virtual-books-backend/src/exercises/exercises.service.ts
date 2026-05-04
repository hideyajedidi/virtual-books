import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Exercise } from './exercise.entity';
import { ExerciseAnswer } from './exercise-answer.entity';

@Injectable()
export class ExercisesService {
  constructor(
    @InjectRepository(Exercise)
    private readonly exerciseRepo: Repository<Exercise>,
    @InjectRepository(ExerciseAnswer)
    private readonly answerRepo: Repository<ExerciseAnswer>,
  ) {}

  findAll(filters: { lessonTitle?: string; bookSlug?: string; grade?: number }) {
    const qb = this.exerciseRepo.createQueryBuilder('e').orderBy('e.unitIndex', 'ASC').addOrderBy('e.lessonIndex', 'ASC').addOrderBy('e.orderIndex', 'ASC');
    if (filters.bookSlug) qb.andWhere('e.bookSlug = :bookSlug', { bookSlug: filters.bookSlug });
    if (filters.grade) qb.andWhere('e.grade = :grade', { grade: filters.grade });
    if (filters.lessonTitle) qb.andWhere('e.lessonTitle ILIKE :lt', { lt: `%${filters.lessonTitle}%` });
    return qb.getMany();
  }

  async saveAnswer(exerciseId: number, answer: any, studentId?: string) {
    const exercise = await this.exerciseRepo.findOne({ where: { id: exerciseId } });
    let isCorrect: boolean | null = null;

    if (exercise && exercise.type === 'mcq') {
      // auto-grade mcq: answer should be array of booleans matching items
      isCorrect = JSON.stringify(answer) === JSON.stringify(exercise.items.map((i: any) => i.correct));
    } else if (exercise && exercise.type === 'ordering') {
      isCorrect = JSON.stringify(answer) === JSON.stringify(exercise.items);
    } else if (exercise && exercise.type === 'matching') {
      // answer: [{left, right}] — order-independent
      const correct = [...exercise.items].sort((a: any, b: any) => a.left.localeCompare(b.left));
      const given = [...answer].sort((a: any, b: any) => a.left.localeCompare(b.left));
      isCorrect = JSON.stringify(correct) === JSON.stringify(given);
    }

    return this.answerRepo.save({ exerciseId, studentId, answer, isCorrect: isCorrect ?? undefined });
  }
}
