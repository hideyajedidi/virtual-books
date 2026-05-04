import { Module } from '@nestjs/common';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { User } from './auth/user.entity';
import { StudentsModule } from './students/students.module';
import { SchoolModule } from './school/school.module';
import { TeacherModule } from './teacher/teacher.module';
import { ChildModule } from './child/child.module';
import { Homework } from './teacher/homework.entity';
import { HomeworkNotification } from './teacher/homework-notification.entity';
import { Teacher } from './school/teacher.entity';
import { Student } from './school/student.entity';
import { Classroom } from './school/classroom.entity';
import { ClassAssignment } from './school/class-assignment.entity';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BooksModule } from './books/books.module';
import { ChaptersModule } from './chapters/chapters.module';
import { PagesModule } from './pages/pages.module';
import { TtsModule } from './tts/tts.module';
import { UnitsModule } from './units/units.module';
import { LessonsModule } from './lessons/lessons.module';
import { ContentBlocksModule } from './content-blocks/content-blocks.module';
import { ExercisesModule } from './exercises/exercises.module';
import { Exercise } from './exercises/exercise.entity';
import { ExerciseAnswer } from './exercises/exercise-answer.entity';
import { MathProgressModule } from './math-progress/math-progress.module';
import { ReadAloudModule } from './read-aloud/read-aloud.module';
import { MathProgress } from './math-progress/math-progress.entity';
import { ModuleSettings, SettingsHistory } from './module-settings';
import { LearningSession, BehaviourEvent, AttentionSignal, ExerciseAttempt, EmotionalFeedback } from './sessions';
import { CompletedItem, CurriculumProgress } from './progress';
import { ShopInventory } from './shop';
import { Book } from './books/book.entity';
import { Unit } from './units/unit.entity';
import { Lesson } from './lessons/lesson.entity';
import { ContentBlock } from './content-blocks/content-block.entity';

dotenv.config({ path: path.join(__dirname, '..', '.env') });

console.log('Database Config Debug:');
console.log(`- HOST: ${process.env.DB_HOST}`);
console.log(`- USER: ${process.env.DB_USERNAME}`);
console.log(`- DB: ${process.env.DB_NAME}`);
console.log(`- PWD defined: ${!!process.env.DB_PASSWORD}`);
console.log(`- PWD length: ${process.env.DB_PASSWORD?.length || 0}`);

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ma_base',
      entities: [
        User,
        Teacher,
        Student,
        Classroom,
        ClassAssignment,
        Homework,
        HomeworkNotification,
        ModuleSettings,
        SettingsHistory,
        LearningSession,
        BehaviourEvent,
        AttentionSignal,
        ExerciseAttempt,
        EmotionalFeedback,
        CompletedItem,
        CurriculumProgress,
        ShopInventory,
        Book,
        Unit,
        Lesson,
        ContentBlock,
        Exercise,
        ExerciseAnswer,
        MathProgress,
      ],
      synchronize: process.env.DB_SYNCHRONIZE ? process.env.DB_SYNCHRONIZE === 'true' : true,
    }),
    BooksModule,
    ChaptersModule,
    PagesModule,
    TtsModule,
    UnitsModule,
    LessonsModule,
    ContentBlocksModule,
    ExercisesModule,
    MathProgressModule,
    AuthModule,
    StudentsModule,
    SchoolModule,
    TeacherModule,
    ChildModule,
    ReadAloudModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
