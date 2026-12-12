import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from "typeorm";
import { ArticleAccess } from "../enums/article-access.enum";
import { ArticleStatus } from "../enums/article-status.enum";
import { ArticleRevisionEntity } from "./article-revision.entity";
import { CategoryEntity } from "./category.entity";
import { TagEntity } from "./tag.entity";
import { NewsSourceEntity } from "../../ingestion/entities/news-source.entity";
import { FactCheckReportEntity } from "../../ingestion/entities/fact-check-report.entity";

@Entity({ name: "articles" })
export class ArticleEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ length: 180 })
  headline!: string;

  @Column({ length: 220, unique: true })
  slug!: string;

  @Column({ type: "varchar", length: 280 })
  summary!: string;

  @Column({ type: "longtext" })
  content!: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  heroImageUrl!: string | null;

  @Column({ type: "simple-json", nullable: true })
  galleryImageUrls!: string[] | null;

  @Column({ length: 120 })
  authorName!: string;

  @Column({ type: "varchar", length: 120, nullable: true })
  reviewerName!: string | null;

  @Column({
    type: "enum",
    enum: ArticleStatus,
    default: ArticleStatus.DRAFT
  })
  status!: ArticleStatus;

  @Column({
    type: "enum",
    enum: ArticleAccess,
    default: ArticleAccess.METERED
  })
  access!: ArticleAccess;

  @Column({ default: false })
  featured!: boolean;

  @Column({ default: false })
  pinned!: boolean;

  @Column({ type: "datetime", nullable: true })
  publishedAt!: Date | null;

  @Column({ type: "datetime", nullable: true })
  sourcePublishedAt!: Date | null;

  @Column({ type: "datetime", nullable: true })
  scheduledFor!: Date | null;

  @Column({ type: "int", default: 1 })
  version!: number;

  @Column({ type: "varchar", length: 280, nullable: true })
  seoTitle!: string | null;

  @Column({ type: "varchar", length: 320, nullable: true })
  seoDescription!: string | null;

  @ManyToMany(() => CategoryEntity, (category) => category.articles)
  @JoinTable({
    name: "article_categories",
    joinColumn: { name: "article_id", referencedColumnName: "id" },
    inverseJoinColumn: { name: "category_id", referencedColumnName: "id" }
  })
  categories!: CategoryEntity[];

  @ManyToMany(() => TagEntity, (tag) => tag.articles)
  @JoinTable({
    name: "article_tags",
    joinColumn: { name: "article_id", referencedColumnName: "id" },
    inverseJoinColumn: { name: "tag_id", referencedColumnName: "id" }
  })
  tags!: TagEntity[];

  @OneToMany(() => ArticleRevisionEntity, (revision) => revision.article)
  revisions!: ArticleRevisionEntity[];

  @ManyToOne(() => NewsSourceEntity, { onDelete: "SET NULL", nullable: true })
  @JoinColumn({ name: "origin_source_id" })
  originSource!: NewsSourceEntity | null;

  @Column({ type: "uuid", name: "origin_source_id", nullable: true })
  originSourceId!: string | null;

  @Column({ type: "varchar", length: 500, nullable: true })
  originSourceUrl!: string | null;

  @Column({ default: false })
  autoPublished!: boolean;

  @OneToOne(() => FactCheckReportEntity, (report) => report.article)
  factCheckReport!: FactCheckReportEntity | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
