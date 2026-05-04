import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('shop_inventory')
export class ShopInventory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'educap_student_id' })
  educapStudentId: number;

  @Column({ name: 'item_id' })
  itemId: string;

  @Column({ name: 'item_name' })
  itemName: string;

  @Column({ name: 'price_paid' })
  pricePaid: number;

  @CreateDateColumn({ name: 'purchased_at' })
  purchasedAt: Date;
}
