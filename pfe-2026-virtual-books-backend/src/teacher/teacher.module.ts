import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClassAssignment } from '../school/class-assignment.entity';
import { Student } from '../school/student.entity';
import { CurriculumProgress } from '../progress/curriculum-progress.entity';
import { LearningSession } from '../sessions/learning-session.entity';
import { Lesson } from '../lessons/lesson.entity';
import { Homework } from './homework.entity';
import { HomeworkNotification } from './homework-notification.entity';
import { TeacherService } from './teacher.service';
import { TeacherController, NotificationsController } from './teacher.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ClassAssignment, Student, CurriculumProgress,
      LearningSession, Lesson, Homework, HomeworkNotification,
    ]),
  ],
  controllers: [TeacherController, NotificationsController],
  providers: [TeacherService],
  exports: [TeacherService],
})
export class TeacherModule {}
