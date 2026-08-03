import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn
} from "typeorm";

@Entity({ name: "recommendation_events" })
@Index(["readerKey", "articleId", "sourceSlot", "eventType"])
export class RecommendationEventEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ length: 120 })
  readerKey!: string;

  @Column({ length: 36 })
  articleId!: string;

  @Column({ length: 40 })
  sourceSlot!: string;

  @Column({ length: 20 })
  eventType!: "impression" | "click";

  @CreateDateColumn()
  createdAt!: Date;
}
