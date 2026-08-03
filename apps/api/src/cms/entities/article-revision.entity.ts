import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn
} from "typeorm";
import { ArticleAccess } from "../enums/article-access.enum";
import { ArticleStatus } from "../enums/article-status.enum";
import { ArticleEntity } from "./article.entity";

@Entity({ name: "article_revisions" })
export class ArticleRevisionEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @ManyToOne(() => ArticleEntity, (article) => article.revisions, { onDelete: "CASCADE" })
  @JoinColumn({ name: "article_id" })
  article!: ArticleEntity;

  @Column({ name: "article_id" })
  articleId!: string;

  @Column()
  headline!: string;

  @Column({ type: "varchar", length: 280 })
  summary!: string;

  @Column({ type: "longtext" })
  content!: string;

  @Column({
    type: "enum",
    enum: ArticleStatus
  })
  status!: ArticleStatus;

  @Column({
    type: "enum",
    enum: ArticleAccess
  })
  access!: ArticleAccess;

  @Column({ type: "simple-json" })
  tagNames!: string[];

  @Column({ type: "simple-json" })
  categoryNames!: string[];

  @Column({ length: 120 })
  editedByName!: string;

  @Column({ type: "varchar", length: 280, nullable: true })
  changeSummary!: string | null;

  @CreateDateColumn()
  createdAt!: Date;
}
