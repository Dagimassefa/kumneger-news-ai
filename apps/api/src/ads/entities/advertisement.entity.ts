import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity({ name: "advertisements" })
export class AdvertisementEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  /** Advertiser name, shown as the caption under the image (e.g. "Capital Hotel"). */
  @Column({ length: 120 })
  title!: string;

  /** Optional short line of text shown under the caption. */
  @Column({ type: "varchar", length: 280, nullable: true })
  description!: string | null;

  @Column({ type: "varchar", length: 500 })
  imageUrl!: string;

  /** Where the reader goes when they click the ad. */
  @Column({ type: "varchar", length: 500 })
  targetUrl!: string;

  @Column({ default: true })
  isActive!: boolean;

  /** Lower numbers show first. */
  @Column({ type: "int", default: 0 })
  sortOrder!: number;

  @Column({ type: "datetime", nullable: true })
  startsAt!: Date | null;

  @Column({ type: "datetime", nullable: true })
  endsAt!: Date | null;

  @Column({ type: "int", default: 0 })
  clicks!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
