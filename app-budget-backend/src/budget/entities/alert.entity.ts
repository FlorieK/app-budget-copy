import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';

export enum AlertType {
  BUDGET_80 = 'budget_80', // Budget catégorie à 80%
  BUDGET_100 = 'budget_100', // Budget catégorie à 100%
  SALARY_80 = 'salary_80', // Dépenses totales à 80% du salaire
  SALARY_100 = 'salary_100', // Dépenses totales à 100% du salaire
}

@Entity('alerts')
export class Alert {
  @PrimaryGeneratedColumn()
  id: number;

  // ✅ CORRECTION POUR SQLITE : varchar au lieu de enum
  @Column({
    type: 'varchar',
    length: 20,
  })
  type: AlertType;

  @Column()
  message: string;

  @Column({ nullable: true })
  categoryId: number; // Pour les alertes de budget de catégorie

  @Column()
  month: number;

  @Column()
  year: number;

  @Column({ default: false })
  isRead: boolean; // Pour marquer une alerte comme lue

  @Column()
  userId: number;

  @CreateDateColumn()
  createdAt: Date;

  // Relations
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;
}