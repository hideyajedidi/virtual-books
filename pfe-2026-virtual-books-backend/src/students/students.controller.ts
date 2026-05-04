import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { StudentsService } from './students.service';

@Controller('students')
@UseGuards(AuthGuard('jwt'))
export class StudentsController {
  constructor(private studentsService: StudentsService) {}

  @Get()
  getAll() {
    return this.studentsService.getStudentsList();
  }

  @Get(':id')
  getOne(@Param('id') id: string) {
    return this.studentsService.getStudentDetail(+id);
  }

  // POST /students/:id/session — save a learning session
  @Post(':id/session')
  saveSession(@Param('id') id: string, @Body() body: any) {
    return this.studentsService.saveSession(+id, body);
  }

  // POST /students/:id/progress — upsert unit progress
  @Post(':id/progress')
  saveProgress(@Param('id') id: string, @Body() body: any) {
    return this.studentsService.saveProgress(+id, body);
  }
}
