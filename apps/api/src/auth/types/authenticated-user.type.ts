import { EditorialRole } from "../enums/editorial-role.enum";

export type AuthenticatedUser = {
  sub: string;
  email: string;
  displayName: string;
  role: EditorialRole;
};
