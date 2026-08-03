import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from "typeorm";
import { ArticleEntity } from "./article.entity";

@Entity({ name: "tags" })
export class TagEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ length: 80, unique: true })
  name!: string;

  @Column({ length: 120, unique: true })
  slug!: string;

  @ManyToMany(() => ArticleEntity, (article) => article.tags)
  articles!: ArticleEntity[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
