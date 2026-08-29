import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from "typeorm";
import { NewsSourceType } from "../enums/news-source-type.enum";

export type HtmlSourceSelectors = {
  itemSelector: string;
  titleSelector: string;
  linkSelector: string;
  linkAttribute?: string;
  excerptSelector?: string;
  dateSelector?: string;
};

@Entity({ name: "news_sources" })
export class NewsSourceEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ length: 120 })
  name!: string;

  @Column({ length: 500 })
  url!: string;

  @Column({
    type: "enum",
    enum: NewsSourceType,
    default: NewsSourceType.RSS
  })
  type!: NewsSourceType;

  @Column({ length: 8, default: "en" })
  language!: string;

  @Column({ type: "int", default: 2 })
  trustTier!: number;

  @Column({ type: "simple-json", nullable: true })
  htmlSelectors!: HtmlSourceSelectors | null;

  @Column({ default: true })
  active!: boolean;

  @Column({ type: "datetime", nullable: true })
  lastFetchedAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
