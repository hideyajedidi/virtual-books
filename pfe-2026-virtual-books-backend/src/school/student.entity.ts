import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { User } from '../auth/user.entity';
import { Classroom } from './classroom.entity';

@Entity('students')
export class Student {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  // Niveau scolaire : 1, 2, 3
  @Column()
  grade: number;

  // Lien vers le compte parent (User avec role=parent)
  @Column({ nullable: true })
  parentUserId: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'parentUserId' })
  parentUser: User;

  // Classe affectée
  @Column({ nullable: true })
  classroomId: number;

  @ManyToOne(() => Classroom, c => c.students, { nullable: true })
  @JoinColumn({ name: 'classroomId' })
  classroom: Classroom;

  @Column({ default: true })
  isActive: boolean;

  // Condition : normal ou adhd
  @Column({ default: 'normal' })
  condition: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
