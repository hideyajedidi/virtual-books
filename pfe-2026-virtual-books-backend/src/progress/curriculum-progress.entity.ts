import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('curriculum_progress')
export class CurriculumProgress {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'educap_student_id' })
  educapStudentId: number;

  @Column({ name: 'unit_title' })
  unitTitle: string;

  @Column({ name: 'unit_completion_rate', type: 'decimal', precision: 5, scale: 2, default: 0 })
  unitCompletionRate: number;

  @Column({ name: 'lessons_completed', default: 0 })
  lessonsCompleted: number;

  @Column({ name: 'total_lessons', default: 0 })
  totalLessons: number;

  @Column({ name: 'first_accessed_at', type: 'date', nullable: true })
  firstAccessedAt: Date;

  @Column({ name: 'last_accessed_at', type: 'date', nullable: true })
  lastAccessedAt: Date;
}
