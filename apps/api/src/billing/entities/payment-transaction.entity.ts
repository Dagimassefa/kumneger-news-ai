import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { PaymentStatus } from "../enums/payment-status.enum";
import { SubscriptionEntity } from "./subscription.entity";

@Entity({ name: "payment_transactions" })
export class PaymentTransactionEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @ManyToOne(() => SubscriptionEntity, { eager: true })
  @JoinColumn({ name: "subscription_id" })
  subscription!: SubscriptionEntity;

  @Column({ name: "subscription_id" })
  subscriptionId!: string;

  @Column({ length: 120, unique: true })
  txRef!: string;

  @Column({ type: "varchar", length: 120, nullable: true })
  chapaReference!: string | null;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  amount!: string;

  @Column({ length: 3, default: "ETB" })
  currency!: string;

  @Column({
    type: "enum",
    enum: PaymentStatus,
    default: PaymentStatus.INITIALIZED
  })
  status!: PaymentStatus;

  @Column({ type: "varchar", length: 255, nullable: true })
  checkoutUrl!: string | null;

  @Column({ type: "simple-json", nullable: true })
  rawInitializeResponse!: Record<string, unknown> | null;

  @Column({ type: "simple-json", nullable: true })
  rawVerifyResponse!: Record<string, unknown> | null;

  @Column({ type: "simple-json", nullable: true })
  rawWebhookEvent!: Record<string, unknown> | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
