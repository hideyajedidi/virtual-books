import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('math_progress')
export class MathProgress {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  studentId: string; // optional, for future auth

  @Column()
  lessonId: string; // e.g. 'math1-l1'

  @Column({ default: 0 })
  attempts: number;

  @Column({ default: 0 })
  correct: number;

  @Column({ default: 0 })
  errors: number;

  @Column({ type: 'int', default: 0 })
  timeSpentSeconds: number;

  @Column({ default: false })
  completed: boolean;

  // Adaptive level: 'easy' | 'normal' | 'hard'
  @Column({ default: 'normal' })
  level: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
