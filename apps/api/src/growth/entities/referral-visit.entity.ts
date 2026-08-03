import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from "typeorm";
import { ReferralCodeEntity } from "./referral-code.entity";

@Entity({ name: "referral_visits" })
export class ReferralVisitEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @ManyToOne(() => ReferralCodeEntity, { eager: true })
  @JoinColumn({ name: "referral_code_id" })
  referralCode!: ReferralCodeEntity;

  @Column({ name: "referral_code_id" })
  referralCodeId!: string;

  @Column({ length: 180, nullable: true })
  referredEmail!: string | null;

  @Column({ length: 20, default: "visited" })
  status!: "visited" | "converted";

  @Column({ length: 120, nullable: true })
  convertedSubscriptionTxRef!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
