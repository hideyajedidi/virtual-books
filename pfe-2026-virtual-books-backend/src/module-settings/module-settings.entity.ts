import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('module_settings')
export class ModuleSettings {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'educap_student_id' })
  educapStudentId: number;

  @Column({ name: 'font_preference', default: 'standard' })
  fontPreference: string;

  @Column({ name: 'audio_speed', default: 'normal' })
  audioSpeed: string;

  @Column({ name: 'total_stars', default: 0 })
  totalStars: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
