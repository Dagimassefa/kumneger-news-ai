import { SetMetadata } from "@nestjs/common";
import { EditorialRole } from "../enums/editorial-role.enum";

export const ROLES_KEY = "roles";
export const Roles = (...roles: EditorialRole[]) => SetMetadata(ROLES_KEY, roles);
