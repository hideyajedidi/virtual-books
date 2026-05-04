import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Homework } from './homework.entity';

@Entity('homework_notifications')
export class HomeworkNotification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  homeworkId: number;

  @ManyToOne(() => Homework, h => h.notifications, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'homeworkId' })
  homework: Homework;

  // educap student id
  @Column()
  studentId: number;

  @Column({ default: false })
  seen: boolean;

  @Column({ nullable: true })
  startedAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
