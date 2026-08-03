import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from "typeorm";
import { ArticleEntity } from "./article.entity";

@Entity({ name: "categories" })
export class CategoryEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ length: 120, unique: true })
  name!: string;

  @Column({ length: 140, unique: true })
  slug!: string;

  @Column({ type: "varchar", length: 280, nullable: true })
  description!: string | null;

  @Column({ default: true })
  isActive!: boolean;

  @ManyToMany(() => ArticleEntity, (article) => article.categories)
  articles!: ArticleEntity[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
