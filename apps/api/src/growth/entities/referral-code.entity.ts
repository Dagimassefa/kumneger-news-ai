import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from "typeorm";
import { SubscriptionEntity } from "../../billing/entities/subscription.entity";

@Entity({ name: "referral_codes" })
export class ReferralCodeEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @ManyToOne(() => SubscriptionEntity, { eager: true })
  @JoinColumn({ name: "subscription_id" })
  subscription!: SubscriptionEntity;

  @Column({ name: "subscription_id", unique: true })
  subscriptionId!: string;

  @Column({ length: 32, unique: true })
  code!: string;

  @Column({ type: "int", default: 0 })
  clicks!: number;

  @Column({ type: "int", default: 0 })
  conversions!: number;

  @Column({ type: "decimal", precision: 10, scale: 2, default: "0.00" })
  creditBalanceEtb!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
