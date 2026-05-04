import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { SchoolService } from './school.service';
import { RolesGuard, Roles } from '../auth/roles.guard';

@Controller('school')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('admin')
export class SchoolController {
  constructor(private schoolService: SchoolService) {}

  // ── Teachers ──
  @Get('teachers')
  getTeachers() { return this.schoolService.getTeachers(); }

  @Post('teachers')
  createTeacher(@Body() body: any) { return this.schoolService.createTeacher(body); }

  @Patch('teachers/:id')
  updateTeacher(@Param('id') id: string, @Body() body: any) { return this.schoolService.updateTeacher(+id, body); }

  @Patch('teachers/:id/reset-password')
  resetTeacherPassword(@Param('id') id: string, @Body() body: { password: string }) {
    return this.schoolService.resetTeacherPassword(+id, body.password);
  }

  @Delete('teachers/:id')
  deleteTeacher(@Param('id') id: string) { return this.schoolService.deleteTeacher(+id); }

  // ── Students ──
  @Get('students')
  getStudents(@Query('grade') grade?: string) { return this.schoolService.getStudents(grade ? +grade : undefined); }

  @Post('students')
  createStudent(@Body() body: any) { return this.schoolService.createStudent(body); }

  @Patch('students/:id')
  updateStudent(@Param('id') id: string, @Body() body: any) { return this.schoolService.updateStudent(+id, body); }

  @Delete('students/:id')
  deleteStudent(@Param('id') id: string) { return this.schoolService.deleteStudent(+id); }

  @Patch('students/:id/assign-class/:classId')
  assignStudentToClass(@Param('id') id: string, @Param('classId') classId: string) {
    return this.schoolService.assignStudentToClass(+id, +classId);
  }

  // ── Classrooms ──
  @Get('classrooms')
  getClassrooms() { return this.schoolService.getClassrooms(); }

  @Post('classrooms')
  createClassroom(@Body() body: any) { return this.schoolService.createClassroom(body); }

  @Patch('classrooms/:id')
  updateClassroom(@Param('id') id: string, @Body() body: any) { return this.schoolService.updateClassroom(+id, body); }

  @Delete('classrooms/:id')
  deleteClassroom(@Param('id') id: string) { return this.schoolService.deleteClassroom(+id); }

  // ── Assignments ──
  @Post('assignments')
  assignTeacher(@Body() body: any) { return this.schoolService.assignTeacher(body); }

  @Delete('assignments/:id')
  removeAssignment(@Param('id') id: string) { return this.schoolService.removeAssignment(+id); }
}
