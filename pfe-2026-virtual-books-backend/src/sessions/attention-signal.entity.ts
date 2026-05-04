import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export enum SignalType {
  IDLE_PERIOD = 'IDLE_PERIOD',
  RANDOM_CLICKS = 'RANDOM_CLICKS',
  EXCESSIVE_SCROLL = 'EXCESSIVE_SCROLL',
  INACTIVITY_LONG = 'INACTIVITY_LONG',
}

@Entity('attention_signals')
export class AttentionSignal {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'session_id' })
  sessionId: number;

  @Column({ name: 'educap_student_id' })
  educapStudentId: number;

  @Column({ name: 'signal_type', type: 'enum', enum: SignalType })
  signalType: SignalType;

  @Column({ name: 'duration_seconds', nullable: true })
  durationSeconds: number;

  @Column({ name: 'extra_clicks_count', nullable: true })
  extraClicksCount: number;

  @Column({ name: 'scroll_distance_px', nullable: true })
  scrollDistancePx: number;

  @CreateDateColumn({ name: 'occurred_at' })
  occurredAt: Date;
}
