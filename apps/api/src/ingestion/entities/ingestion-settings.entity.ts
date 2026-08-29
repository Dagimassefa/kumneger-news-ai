import { Column, Entity, PrimaryColumn, UpdateDateColumn } from "typeorm";

@Entity({ name: "ingestion_settings" })
export class IngestionSettingsEntity {
  @PrimaryColumn({ default: 1 })
  id!: number;

  @Column({ type: "int", default: 75 })
  autoPublishThreshold!: number;

  @UpdateDateColumn()
  updatedAt!: Date;
}
