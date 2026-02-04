import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Category } from '../../category/entities/category.entity';

@Entity('budgets')
export class Budget {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('decimal', { precision: 10, scale: 2 })
  amount: number; // Montant du budget mensuel

  @Column()
  month: number; // 1-12

  @Column()
  year: number;

  @Column()
  categoryId: number;

  @Column()
  userId: number;

  @Column({ default: false })
  alert80Triggered: boolean; // Alerte à 80% déclenchée

  @Column({ default: false })
  alert100Triggered: boolean; // Alerte à 100% déclenchée

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Category, (category) => category.budgets, { 
    onDelete: 'CASCADE' 
  })
  @JoinColumn({ name: 'categoryId' })
  category: Category;
}