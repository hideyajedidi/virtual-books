import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Teacher } from './teacher.entity';
import { Classroom } from './classroom.entity';

@Entity('class_assignments')
export class ClassAssignment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  teacherId: number;

  @ManyToOne(() => Teacher, t => t.assignments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'teacherId' })
  teacher: Teacher;

  @Column()
  classroomId: number;

  @ManyToOne(() => Classroom, c => c.assignments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'classroomId' })
  classroom: Classroom;

  @Column({ default: '2025-2026' })
  schoolYear: string;

  @CreateDateColumn()
  createdAt: Date;
}
