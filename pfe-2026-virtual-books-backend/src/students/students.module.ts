import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CurriculumProgress } from '../progress/curriculum-progress.entity';
import { LearningSession } from '../sessions/learning-session.entity';
import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';

@Module({
  imports: [TypeOrmModule.forFeature([CurriculumProgress, LearningSession])],
  controllers: [StudentsController],
  providers: [StudentsService],
})
export class StudentsModule {}
