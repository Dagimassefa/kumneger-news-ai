import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "uploads" })
export class UploadEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ length: 64 })
  mimeType!: string;

  @Column({ type: "longblob" })
  data!: Buffer;

  @CreateDateColumn()
  createdAt!: Date;
}
