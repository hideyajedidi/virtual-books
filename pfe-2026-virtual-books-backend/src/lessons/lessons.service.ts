import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lesson } from './lesson.entity';

@Injectable()
export class LessonsService {
  constructor(
    @InjectRepository(Lesson)
    private lessonRepo: Repository<Lesson>,
  ) {}

  async findAll(unitId?: number) {
    if (unitId) {
      return this.lessonRepo.find({ 
        where: { unitId },
        order: { orderIndex: 'ASC' }
      });
    }
    return this.lessonRepo.find({ order: { orderIndex: 'ASC' } });
  }

  async findOne(id: number) {
    return this.lessonRepo.findOne({ where: { id } });
  }

  async findByUnitId(unitId: number) {
    return this.lessonRepo.find({ 
      where: { unitId },
      order: { orderIndex: 'ASC' }
    });
  }

  async create(data: Partial<Lesson>) {
    const lesson = this.lessonRepo.create(data);
    return this.lessonRepo.save(lesson);
  }

  async remove(id: number) {
    return this.lessonRepo.delete(id);
  }
}
