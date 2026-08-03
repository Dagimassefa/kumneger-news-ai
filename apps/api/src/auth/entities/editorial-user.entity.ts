import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { EditorialRole } from "../enums/editorial-role.enum";

@Entity({ name: "editorial_users" })
export class EditorialUserEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ length: 120 })
  displayName!: string;

  @Column({ length: 180, unique: true })
  email!: string;

  @Column({ length: 255 })
  passwordHash!: string;

  @Column({
    type: "enum",
    enum: EditorialRole,
    default: EditorialRole.WRITER
  })
  role!: EditorialRole;

  @Column({ default: true })
  isActive!: boolean;

  @Column({ type: "datetime", nullable: true })
  lastLoginAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
