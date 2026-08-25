import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity({ name: "reader_accounts" })
export class ReaderAccountEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ length: 180, unique: true })
  email!: string;

  @Column({ length: 120 })
  displayName!: string;

  @Column({ type: "varchar", length: 255 })
  passwordHash!: string;

  @Column({ type: "datetime", nullable: true })
  lastLoginAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
