import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn
} from "typeorm";
import { FactCheckVerdict } from "../enums/fact-check-verdict.enum";
import { ArticleEntity } from "../../cms/entities/article.entity";

export type FactCheckEvidenceItem = {
  sourceName: string;
  url: string;
  language: string;
  snippet: string;
  stance: "supports" | "refutes" | "neutral";
  trustTier: number;
};

@Entity({ name: "fact_check_reports" })
export class FactCheckReportEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @OneToOne(() => ArticleEntity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "article_id" })
  article!: ArticleEntity;

  @Column({ name: "article_id" })
  articleId!: string;

  @Column({
    type: "enum",
    enum: FactCheckVerdict,
    default: FactCheckVerdict.INSUFFICIENT
  })
  verdict!: FactCheckVerdict;

  @Column({ type: "int", default: 0 })
  credibilityScore!: number;

  @Column({ type: "simple-json" })
  evidence!: FactCheckEvidenceItem[];

  @Column({ length: 120 })
  modelVersion!: string;

  @CreateDateColumn()
  checkedAt!: Date;
}
