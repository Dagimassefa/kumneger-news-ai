import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreateAdvertisementDto } from "./dto/create-advertisement.dto";
import { UpdateAdvertisementDto } from "./dto/update-advertisement.dto";
import { AdvertisementEntity } from "./entities/advertisement.entity";

function toDate(value: string | null | undefined) {
  return value ? new Date(value) : null;
}

@Injectable()
export class AdsService {
  constructor(
    @InjectRepository(AdvertisementEntity)
    private readonly ads: Repository<AdvertisementEntity>
  ) {}

  listAll() {
    return this.ads.find({ order: { sortOrder: "ASC", createdAt: "DESC" } });
  }

  /** Ads readers should see right now: switched on and inside their date window. */
  async listActive() {
    const now = new Date();
    const ads = await this.ads.find({
      where: { isActive: true },
      order: { sortOrder: "ASC", createdAt: "DESC" }
    });

    return ads
      .filter((ad) => (!ad.startsAt || ad.startsAt <= now) && (!ad.endsAt || ad.endsAt > now))
      .map((ad) => ({
        id: ad.id,
        title: ad.title,
        description: ad.description,
        imageUrl: ad.imageUrl,
        targetUrl: ad.targetUrl
      }));
  }

  async create(dto: CreateAdvertisementDto) {
    const startsAt = toDate(dto.startsAt);
    const endsAt = toDate(dto.endsAt);
    this.assertWindow(startsAt, endsAt);

    return this.ads.save(
      this.ads.create({
        title: dto.title,
        description: dto.description || null,
        imageUrl: dto.imageUrl,
        targetUrl: dto.targetUrl,
        isActive: dto.isActive ?? true,
        sortOrder: dto.sortOrder ?? 0,
        startsAt,
        endsAt
      })
    );
  }

  async update(id: string, dto: UpdateAdvertisementDto) {
    const ad = await this.findById(id);
    const startsAt = dto.startsAt === undefined ? ad.startsAt : toDate(dto.startsAt);
    const endsAt = dto.endsAt === undefined ? ad.endsAt : toDate(dto.endsAt);
    this.assertWindow(startsAt, endsAt);

    return this.ads.save(
      this.ads.merge(ad, {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.description !== undefined ? { description: dto.description || null } : {}),
        ...(dto.imageUrl !== undefined ? { imageUrl: dto.imageUrl } : {}),
        ...(dto.targetUrl !== undefined ? { targetUrl: dto.targetUrl } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
        ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
        startsAt,
        endsAt
      })
    );
  }

  async remove(id: string) {
    const ad = await this.findById(id);
    await this.ads.remove(ad);
    return { deleted: true };
  }

  async recordClick(id: string) {
    // Atomic increment; unknown ids are ignored so the public endpoint leaks nothing.
    await this.ads.increment({ id }, "clicks", 1);
  }

  private async findById(id: string) {
    const ad = await this.ads.findOne({ where: { id } });
    if (!ad) {
      throw new NotFoundException(`Advertisement ${id} not found`);
    }
    return ad;
  }

  private assertWindow(startsAt: Date | null, endsAt: Date | null) {
    if (startsAt && endsAt && endsAt <= startsAt) {
      throw new BadRequestException("The end date must be after the start date.");
    }
  }
}
