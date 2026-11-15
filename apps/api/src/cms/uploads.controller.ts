import { Controller, Get, Header, NotFoundException, Param, ParseUUIDPipe, StreamableFile } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { UploadEntity } from "./entities/upload.entity";

@Controller("uploads")
export class UploadsController {
  constructor(@InjectRepository(UploadEntity) private readonly uploads: Repository<UploadEntity>) {}

  @Get(":id")
  @Header("X-Content-Type-Options", "nosniff")
  @Header("Cache-Control", "public, max-age=31536000, immutable")
  async getImage(@Param("id", ParseUUIDPipe) id: string) {
    const upload = await this.uploads.findOneBy({ id });
    if (!upload) throw new NotFoundException("Image not found");
    return new StreamableFile(upload.data, { type: upload.mimeType, disposition: "inline" });
  }
}
