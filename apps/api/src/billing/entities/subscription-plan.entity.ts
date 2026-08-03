import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { SubscriptionPlanInterval } from "../enums/subscription-plan-interval.enum";

@Entity({ name: "subscription_plans" })
export class SubscriptionPlanEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ length: 80, unique: true })
  code!: string;

  @Column({ length: 120 })
  name!: string;

  @Column({
    type: "enum",
    enum: SubscriptionPlanInterval
  })
  interval!: SubscriptionPlanInterval;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  price!: string;

  @Column({ length: 3, default: "ETB" })
  currency!: string;

  @Column({ type: "simple-json", nullable: true })
  features!: string[] | null;

  @Column({ default: true })
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
