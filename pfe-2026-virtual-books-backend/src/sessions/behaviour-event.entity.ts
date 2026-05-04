import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export enum EventType {
  AUDIO_PLAYED = 'AUDIO_PLAYED',
  ITEM_COMPLETED = 'ITEM_COMPLETED',
  LESSON_FINISHED = 'LESSON_FINISHED',
  VOCAB_REVEALED = 'VOCAB_REVEALED',
  NAV_NEXT = 'NAV_NEXT',
  NAV_PREV = 'NAV_PREV',
  FONT_CHANGED = 'FONT_CHANGED',
  SPEED_CHANGED = 'SPEED_CHANGED',
  SHOP_PURCHASE = 'SHOP_PURCHASE',
  VOLUNTARY_PAUSE = 'VOLUNTARY_PAUSE',
  SESSION_INTERRUPTED = 'SESSION_INTERRUPTED',
}

@Entity('behaviour_events')
export class BehaviourEvent {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'session_id' })
  sessionId: number;

  @Column({ name: 'educap_student_id' })
  educapStudentId: number;

  @Column({ name: 'event_type', type: 'enum', enum: EventType })
  eventType: EventType;

  @Column({ name: 'unit_title' })
  unitTitle: string;

  @Column({ name: 'lesson_title' })
  lessonTitle: string;

  @Column({ name: 'item_index', nullable: true })
  itemIndex: number;

  @Column({ name: 'item_label', nullable: true })
  itemLabel: string;

  @Column({ name: 'metadata', type: 'json', nullable: true })
  metadata: any;

  @CreateDateColumn({ name: 'occurred_at' })
  occurredAt: Date;
}
