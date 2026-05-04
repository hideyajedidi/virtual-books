import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContentBlock } from './content-block.entity';

@Injectable()
export class ContentBlocksService {
  constructor(
    @InjectRepository(ContentBlock)
    private contentBlockRepo: Repository<ContentBlock>,
  ) {}

  async findAll(lessonId?: number) {
    if (lessonId) {
      return this.contentBlockRepo.find({ where: { lessonId }, order: { orderIndex: 'ASC' } });
    }
    return this.contentBlockRepo.find({ order: { orderIndex: 'ASC' } });
  }

  async findOne(id: number) {
    return this.contentBlockRepo.findOne({ where: { id } });
  }

  async findByLessonId(lessonId: number) {
    return this.contentBlockRepo.find({ where: { lessonId }, order: { orderIndex: 'ASC' } });
  }

  async create(data: Partial<ContentBlock>) {
    const block = this.contentBlockRepo.create(data);
    return this.contentBlockRepo.save(block);
  }

  async createBulk(data: Partial<ContentBlock>[]) {
    const blocks = this.contentBlockRepo.create(data);
    return this.contentBlockRepo.save(blocks);
  }

  async update(id: number, data: Partial<ContentBlock>) {
    await this.contentBlockRepo.update(id, data);
    return this.contentBlockRepo.findOne({ where: { id } });
  }

  async deleteByLesson(lessonId: number) {
    return this.contentBlockRepo.delete({ lessonId });
  }

  async remove(id: number) {
    return this.contentBlockRepo.delete(id);
  }
}
