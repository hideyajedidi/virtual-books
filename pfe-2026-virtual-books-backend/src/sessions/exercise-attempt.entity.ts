import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('exercise_attempts')
export class ExerciseAttempt {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'session_id' })
  sessionId: number;

  @Column({ name: 'educap_student_id' })
  educapStudentId: number;

  @Column({ name: 'lesson_title' })
  lessonTitle: string;

  @Column({ name: 'item_index' })
  itemIndex: number;

  @Column({ name: 'attempt_number' })
  attemptNumber: number;

  @Column({ name: 'answer_given' })
  answerGiven: string;

  @Column({ name: 'correct_answer' })
  correctAnswer: string;

  @Column({ name: 'is_correct' })
  isCorrect: boolean;

  @Column({ name: 'response_time_seconds' })
  responseTimeSeconds: number;

  @Column({ name: 'hint_used' })
  hintUsed: boolean;

  @CreateDateColumn({ name: 'attempted_at' })
  attemptedAt: Date;
}
