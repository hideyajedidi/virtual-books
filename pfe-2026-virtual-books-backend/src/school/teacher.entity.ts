import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { ClassAssignment } from './class-assignment.entity';

@Entity('teachers')
export class Teacher {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  // Nom affiché en arabe (optionnel)
  @Column({ nullable: true })
  displayName: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string; // hashed

  // Matières enseignées ex: ["رياضيات","قراءة"]
  @Column({ type: 'jsonb', default: [] })
  subjects: string[];

  // Niveau scolaire : 1, 2, 3 (peut enseigner plusieurs niveaux)
  @Column({ type: 'jsonb', default: [] })
  grades: number[];

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => ClassAssignment, a => a.teacher)
  assignments: ClassAssignment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
