import { Injectable } from '@nestjs/common';

@Injectable()
export class ChaptersService {
  private chapters = [
    { id: 1, bookId: 1, title: 'Introduction à la neurodiversité' },
    { id: 2, bookId: 1, title: 'Comprendre le TDAH' },
    { id: 3, bookId: 2, title: 'Méthodes d’apprentissage' },
  ];

  findAll() {
    return this.chapters;
  }

  findByBook(bookId: number) {
    return this.chapters.filter(ch => ch.bookId === bookId);
  }

  findOne(id: number) {
    return this.chapters.find(ch => ch.id === id);
  }
}
