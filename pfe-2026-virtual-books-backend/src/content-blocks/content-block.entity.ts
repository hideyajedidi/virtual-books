import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Lesson } from '../lessons/lesson.entity';

@Entity('content_blocks')
export class ContentBlock {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  type: string; // 'reading', 'vocab', 'exercise', 'poem', 'quiz', 'match', 'syllable', 'order', 'sort'

  @Column({ type: 'text', nullable: true })
  text: string;

  @Column({ type: 'text', nullable: true })
  text2: string; // for poems (2nd hemistich)

  @Column({ nullable: true })
  img: string;

  @Column({ type: 'jsonb', nullable: true })
  items: any[]; // for vocab items

  @Column({ type: 'jsonb', nullable: true })
  choices: string[]; // for quiz

  @Column({ nullable: true })
  answer: string;

  @Column({ type: 'jsonb', nullable: true })
  pairs: any[]; // for match exercises

  @Column({ nullable: true })
  wordPart: string; // for syllable exercises

  @Column({ type: 'jsonb', nullable: true })
  syllables: string[];

  @Column({ type: 'jsonb', nullable: true })
  words: string[]; // for order exercises

  @Column({ nullable: true })
  correctOrder: string;

  @Column({ type: 'jsonb', nullable: true })
  categories: string[]; // for sort exercises

  @Column({ type: 'jsonb', nullable: true })
  itemsToSort: any[];

  @Column({ nullable: true })
  display: string;

  @Column({ nullable: true })
  question: string;

  @Column({ default: 0 })
  orderIndex: number;

  @ManyToOne(() => Lesson, lesson => lesson.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lessonId' })
  lesson: Lesson;

  @Column()
  lessonId: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
