import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Unit } from './unit.entity';

@Injectable()
export class UnitsService {
  constructor(
    @InjectRepository(Unit)
    private unitRepo: Repository<Unit>,
  ) {}

  async findAll(bookId?: number) {
    if (bookId) {
      return this.unitRepo.find({ 
        where: { bookId },
        order: { orderIndex: 'ASC' }
      });
    }
    return this.unitRepo.find({ order: { orderIndex: 'ASC' } });
  }

  async findOne(id: number) {
    return this.unitRepo.findOne({ where: { id } });
  }

  async findByBookId(bookId: number) {
    return this.unitRepo.find({ 
      where: { bookId },
      order: { orderIndex: 'ASC' }
    });
  }

  async create(data: Partial<Unit>) {
    const unit = this.unitRepo.create(data);
    return this.unitRepo.save(unit);
  }

  async remove(id: number) {
    return this.unitRepo.delete(id);
  }
}
