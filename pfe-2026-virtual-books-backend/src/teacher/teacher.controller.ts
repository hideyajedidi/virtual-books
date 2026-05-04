import { Controller, Get, Post, Patch, Delete, Param, Body, Request, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TeacherService } from './teacher.service';

// Guard: only teachers
import { RolesGuard, Roles } from '../auth/roles.guard';

@Controller('teacher')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('enseignant')
export class TeacherController {
  constructor(private teacherService: TeacherService) {}

  // ── Classes ──
  @Get('classes')
  getMyClasses(@Request() req: any) {
    return this.teacherService.getMyClasses(req.user.id);
  }

  @Get('classes/:id/students')
  getClassStudents(@Request() req: any, @Param('id') id: string) {
    return this.teacherService.getClassStudents(req.user.id, +id);
  }

  @Get('students/:id/progress')
  getStudentProgress(@Request() req: any, @Param('id') id: string) {
    return this.teacherService.getStudentProgress(req.user.id, +id);
  }

  // ── Homework ──
  @Post('homework')
  createHomework(@Request() req: any, @Body() body: any) {
    return this.teacherService.createHomework(req.user.id, body);
  }

  @Get('homework')
  getMyHomeworks(@Request() req: any) {
    return this.teacherService.getMyHomeworks(req.user.id);
  }

  @Patch('homework/:id')
  updateHomework(@Request() req: any, @Param('id') id: string, @Body() body: any) {
    return this.teacherService.updateHomework(req.user.id, +id, body);
  }

  @Delete('homework/:id')
  deleteHomework(@Request() req: any, @Param('id') id: string) {
    return this.teacherService.deleteHomework(req.user.id, +id);
  }

  @Get('lessons')
  getLessons() {
    return this.teacherService.getLessons();
  }
}

// ── Student notifications controller (accessible by parent/student) ──
import { Controller as Ctrl } from '@nestjs/common';

@Ctrl('notifications')
@UseGuards(AuthGuard('jwt'))
export class NotificationsController {
  constructor(private teacherService: TeacherService) {}

  @Get('my/:studentId')
  getNotifications(@Param('studentId') id: string) {
    return this.teacherService.getStudentNotifications(+id);
  }

  @Patch(':id/seen/:studentId')
  markSeen(@Param('id') id: string, @Param('studentId') sid: string) {
    return this.teacherService.markSeen(+sid, +id);
  }

  @Patch(':id/start/:studentId')
  markStarted(@Param('id') id: string, @Param('studentId') sid: string) {
    return this.teacherService.markStarted(+sid, +id);
  }
}
