import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Student } from '../school/student.entity';
import { Book } from '../books/book.entity';
import { CurriculumProgress } from '../progress/curriculum-progress.entity';
import { LearningSession } from '../sessions/learning-session.entity';
import { HomeworkNotification } from '../teacher/homework-notification.entity';
import { ChildService } from './child.service';
import { ChildController } from './child.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Student, Book, CurriculumProgress, LearningSession, HomeworkNotification])],
  controllers: [ChildController],
  providers: [ChildService],
})
export class ChildModule {}
