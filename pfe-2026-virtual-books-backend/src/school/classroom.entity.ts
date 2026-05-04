import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Student } from './student.entity';
import { ClassAssignment } from './class-assignment.entity';

@Entity('classrooms')
export class Classroom {
  @PrimaryGeneratedColumn()
  id: number;

  // ex: "3ème A", "2ème B"
  @Column({ unique: true })
  name: string;

  // Niveau scolaire de la classe : 1, 2, 3
  @Column()
  grade: number;

  // Année scolaire ex: "2025-2026"
  @Column({ default: '2025-2026' })
  schoolYear: string;

  @OneToMany(() => Student, s => s.classroom)
  students: Student[];

  @OneToMany(() => ClassAssignment, a => a.classroom)
  assignments: ClassAssignment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
