import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export enum DifficultyRating {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
}

@Entity('emotional_feedback')
export class EmotionalFeedback {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'session_id' })
  sessionId: number;

  @Column({ name: 'educap_student_id' })
  educapStudentId: number;

  @Column({ name: 'lesson_title' })
  lessonTitle: string;

  @Column({ name: 'emoji_rating' })
  emojiRating: string;

  @Column({ name: 'difficulty_rating', type: 'enum', enum: DifficultyRating })
  difficultyRating: DifficultyRating;

  @CreateDateColumn({ name: 'submitted_at' })
  submittedAt: Date;
}
