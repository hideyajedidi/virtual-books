import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('completed_items')
export class CompletedItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'educap_student_id' })
  educapStudentId: number;

  @Column({ name: 'unit_title' })
  unitTitle: string;

  @Column({ name: 'lesson_title' })
  lessonTitle: string;

  @Column({ name: 'item_index' })
  itemIndex: number;

  @Column({ name: 'item_label' })
  itemLabel: string;

  @CreateDateColumn({ name: 'completed_at' })
  completedAt: Date;
}
