import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn
} from "typeorm";
import { TranslationStatus } from "../enums/translation-status.enum";
import { NewsSourceEntity } from "./news-source.entity";

@Entity({ name: "ingested_articles" })
export class IngestedArticleEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @ManyToOne(() => NewsSourceEntity, { onDelete: "SET NULL", nullable: true })
  @JoinColumn({ name: "source_id" })
  source!: NewsSourceEntity | null;

  @Column({ type: "uuid", name: "source_id", nullable: true })
  sourceId!: string | null;

  @Column({ type: "varchar", length: 500, unique: true })
  sourceUrl!: string;

  @Column({ type: "varchar", length: 64 })
  contentHash!: string;

  @Column({ length: 8 })
  originalLanguage!: string;

  @Column({ type: "varchar", length: 500 })
  originalTitle!: string;

  @Column({ type: "text", nullable: true })
  originalExcerpt!: string | null;

  @Column({ type: "varchar", length: 500, nullable: true })
  translatedTitle!: string | null;

  @Column({ type: "text", nullable: true })
  translatedSummary!: string | null;

  @Column({
    type: "enum",
    enum: TranslationStatus,
    default: TranslationStatus.PENDING
  })
  translationStatus!: TranslationStatus;

  @Column({ type: "simple-json", nullable: true })
  embedding!: number[] | null;

  @Column({ type: "varchar", length: 160, nullable: true })
  embeddingModel!: string | null;

  @Column({ type: "uuid", nullable: true })
  articleId!: string | null;

  @Column({ type: "datetime" })
  fetchedAt!: Date;

  @Column({ type: "datetime", nullable: true })
  sourcePublishedAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;
}
