import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export enum TimeOfDay {
  MORNING = 'MORNING',
  AFTER_SCHOOL = 'AFTER_SCHOOL',
  EVENING = 'EVENING',
  LATE_NIGHT = 'LATE_NIGHT',
}

@Entity('learning_sessions')
export class LearningSession {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'educap_student_id' })
  educapStudentId: number;

  @Column({ name: 'unit_title' })
  unitTitle: string;

  @Column({ name: 'lesson_title' })
  lessonTitle: string;

  @CreateDateColumn({ name: 'started_at' })
  startedAt: Date;

  @Column({ name: 'ended_at', nullable: true })
  endedAt: Date;

  @Column({ name: 'items_completed', default: 0 })
  itemsCompleted: number;

  @Column({ name: 'total_items', default: 0 })
  totalItems: number;

  @Column({ name: 'audio_plays', default: 0 })
  audioPlays: number;

  @Column({ name: 'stars_earned', default: 0 })
  starsEarned: number;

  @Column({ name: 'day_of_week' })
  dayOfWeek: string;

  @Column({ name: 'time_of_day', type: 'enum', enum: TimeOfDay })
  timeOfDay: TimeOfDay;
}
