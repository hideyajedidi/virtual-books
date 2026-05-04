import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from './book.entity';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private bookRepo: Repository<Book>,
  ) {}

  async findAll(grade?: number) {
    if (grade) {
      return this.bookRepo.find({ where: { grade } });
    }
    return this.bookRepo.find();
  }

  async findOne(id: number) {
    return this.bookRepo.findOne({ where: { id } });
  }

  async findBySlug(slug: string) {
    return this.bookRepo.findOne({ where: { slug } });
  }
}

