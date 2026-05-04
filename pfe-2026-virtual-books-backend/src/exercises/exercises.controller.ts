import { Controller, Get, Post, Param, Body, Query, ParseIntPipe } from '@nestjs/common';
import { ExercisesService } from './exercises.service';

@Controller('exercises')
export class ExercisesController {
  constructor(private readonly svc: ExercisesService) {}

  // GET /exercises?bookSlug=tamarin-3&grade=3&lessonTitle=...
  @Get()
  findAll(
    @Query('bookSlug') bookSlug?: string,
    @Query('grade') grade?: string,
    @Query('lessonTitle') lessonTitle?: string,
  ) {
    return this.svc.findAll({
      bookSlug,
      grade: grade ? Number(grade) : undefined,
      lessonTitle,
    });
  }

  // POST /exercises/:id/answer
  @Post(':id/answer')
  saveAnswer(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { answer: any; studentId?: string },
  ) {
    return this.svc.saveAnswer(id, body.answer, body.studentId);
  }
}
