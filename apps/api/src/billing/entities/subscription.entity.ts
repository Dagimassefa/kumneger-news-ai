import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { SubscriptionPlanEntity } from "./subscription-plan.entity";
import { DigestFrequency } from "../../growth/enums/digest-frequency.enum";
import { SubscriptionStatus } from "../enums/subscription-status.enum";

@Entity({ name: "subscriptions" })
export class SubscriptionEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @ManyToOne(() => SubscriptionPlanEntity, { eager: true })
  @JoinColumn({ name: "plan_id" })
  plan!: SubscriptionPlanEntity;

  @Column({ name: "plan_id" })
  planId!: string;

  @Column({ length: 180 })
  readerEmail!: string;

  @Column({ length: 120 })
  readerFirstName!: string;

  @Column({ type: "varchar", length: 120, nullable: true })
  readerLastName!: string | null;

  @Column({ type: "varchar", length: 20, nullable: true })
  readerPhone!: string | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  readerPasswordHash!: string | null;

  @Column({
    type: "enum",
    enum: SubscriptionStatus,
    default: SubscriptionStatus.PENDING
  })
  status!: SubscriptionStatus;

  @Column({ length: 120, unique: true })
  txRef!: string;

  @Column({ type: "varchar", length: 120, nullable: true })
  chapaReference!: string | null;

  @Column({ type: "datetime", nullable: true })
  startsAt!: Date | null;

  @Column({ type: "datetime", nullable: true })
  expiresAt!: Date | null;

  @Column({ type: "datetime", nullable: true })
  lastPaymentAt!: Date | null;

  @Column({ type: "datetime", nullable: true })
  nextBillingAt!: Date | null;

  @Column({ type: "datetime", nullable: true })
  canceledAt!: Date | null;

  @Column({ type: "varchar", length: 280, nullable: true })
  notes!: string | null;

  @Column({ default: false })
  digestOptIn!: boolean;

  @Column({
    type: "enum",
    enum: DigestFrequency,
    default: DigestFrequency.WEEKLY
  })
  digestFrequency!: DigestFrequency;

  @Column({ type: "varchar", length: 32, nullable: true })
  referredByCode!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
