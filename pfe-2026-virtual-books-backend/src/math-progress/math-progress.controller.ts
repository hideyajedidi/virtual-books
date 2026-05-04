import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { MathProgressService } from './math-progress.service';

@Controller('math-progress')
export class MathProgressController {
  constructor(private readonly svc: MathProgressService) {}

  // GET /math-progress?studentId=xxx&lessonId=math1-l1
  @Get()
  getProgress(
    @Query('studentId') studentId: string,
    @Query('lessonId') lessonId?: string,
  ) {
    return this.svc.getProgress(studentId || 'anonymous', lessonId);
  }

  // GET /math-progress/stats?studentId=xxx
  @Get('stats')
  getStats(@Query('studentId') studentId: string) {
    return this.svc.getStats(studentId || 'anonymous');
  }

  // POST /math-progress/answer
  @Post('answer')
  recordAnswer(@Body() body: {
    studentId?: string;
    lessonId: string;
    correct: boolean;
    timeSpentSeconds?: number;
  }) {
    return this.svc.recordAnswer(body);
  }
}
