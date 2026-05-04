import { Injectable } from '@nestjs/common';

@Injectable()
export class PagesService {
  private pages = [
    { id: 1, chapterId: 1, content: 'Contenu page 1...' },
    { id: 2, chapterId: 1, content: 'Contenu page 2...' },
    { id: 3, chapterId: 2, content: 'Contenu page 3...' },
  ];

  findAll() {
    return this.pages;
  }

  findByChapter(chapterId: number) {
    return this.pages.filter(p => p.chapterId === chapterId);
  }

  findOne(id: number) {
    return this.pages.find(p => p.id === id);
  }
}
