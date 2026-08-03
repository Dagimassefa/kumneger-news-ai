import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from "typeorm";

@Entity({ name: "article_reads" })
@Index(["readerKey", "articleId"], { unique: true })
export class ArticleReadEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ length: 120 })
  readerKey!: string;

  @Column({ length: 36 })
  articleId!: string;

  @Column({ length: 7 })
  monthKey!: string;

  @CreateDateColumn()
  firstReadAt!: Date;

  @UpdateDateColumn()
  lastReadAt!: Date;
}
