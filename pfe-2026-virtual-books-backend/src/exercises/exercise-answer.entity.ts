import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('exercise_answers')
export class ExerciseAnswer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  exerciseId: number;

  @Column({ nullable: true })
  studentId: string; // optional, for future auth

  @Column({ type: 'jsonb' })
  answer: any; // free-form student answer

  @Column({ nullable: true })
  isCorrect: boolean;

  @CreateDateColumn()
  answeredAt: Date;
}
