import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('settings_history')
export class SettingsHistory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'educap_student_id' })
  educapStudentId: number;

  @Column({ name: 'setting_name' })
  settingName: string;

  @Column({ name: 'old_value' })
  oldValue: string;

  @Column({ name: 'new_value' })
  newValue: string;

  @Column({ name: 'changed_by' })
  changedBy: string;

  @CreateDateColumn({ name: 'changed_at' })
  changedAt: Date;
}
