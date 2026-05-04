import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  slug: string;

  @Column()
  title: string;

  @Column({ nullable: true })
  titleAr: string;

  @Column({ nullable: true })
  subtitle: string;

  @Column({ nullable: true })
  emoji: string;

  @Column({ nullable: true })
  color: string;

  @Column({ nullable: true })
  colorLight: string;

  @Column({ nullable: true })
  shadow: string;

  @Column({ nullable: true })
  badge: string;

  @Column({ default: 0 })
  progress: number;

  @Column({ default: 0 })
  totalLessons: number;

  @Column()
  grade: number;

  @Column({ nullable: true })
  soundText: string;

  @Column({ nullable: true })
  cover: string;

  @Column({ nullable: true })
  category: string;

  @Column({ nullable: true })
  language: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
