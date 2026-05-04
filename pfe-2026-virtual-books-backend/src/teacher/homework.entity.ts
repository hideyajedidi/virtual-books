import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Teacher } from '../school/teacher.entity';
import { Classroom } from '../school/classroom.entity';
import { HomeworkNotification } from './homework-notification.entity';

@Entity('homeworks')
export class Homework {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  teacherId: number;

  @ManyToOne(() => Teacher, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'teacherId' })
  teacher: Teacher;

  @Column()
  classroomId: number;

  @ManyToOne(() => Classroom, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'classroomId' })
  classroom: Classroom;

  @Column()
  subject: string;

  @Column({ type: 'text' })
  instruction: string;

  @Column({ nullable: true })
  targetLessonId: number;

  @Column({ nullable: true, type: 'text' })
  targetLessonTitle: string;

  @Column({ type: 'date' })
  dueDate: string;

  @OneToMany(() => HomeworkNotification, n => n.homework, { cascade: true })
  notifications: HomeworkNotification[];

  @CreateDateColumn()
  createdAt: Date;
}
