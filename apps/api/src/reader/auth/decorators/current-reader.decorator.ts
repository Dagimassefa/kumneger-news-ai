import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { AuthenticatedReader } from "../types/authenticated-reader.type";

export const CurrentReader = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedReader => {
    const request = context.switchToHttp().getRequest<{ reader: AuthenticatedReader }>();
    return request.reader;
  }
);
