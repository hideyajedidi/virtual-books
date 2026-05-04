import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('exercises')
export class Exercise {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  bookSlug: string; // 'tamarin-3'

  @Column({ nullable: true })
  grade: number; // 3

  @Column({ nullable: true })
  lessonTitle: string; // maps to qiraa-3 lesson title

  @Column({ nullable: true })
  unitIndex: number;

  @Column({ nullable: true })
  lessonIndex: number;

  // Type: 'matching' | 'ordering' | 'table-fill' | 'mcq' | 'open-writing'
  @Column()
  type: string;

  @Column({ type: 'text' })
  instruction: string; // the Arabic instruction text

  // items stored as JSONB — structure depends on type
  @Column({ type: 'jsonb', nullable: true })
  items: any;

  @Column({ nullable: true })
  orderIndex: number;

  @CreateDateColumn()
  createdAt: Date;
}
