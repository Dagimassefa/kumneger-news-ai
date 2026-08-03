import { Body, Controller, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { UpdateDigestPreferenceDto } from "./dto/update-digest-preference.dto";
import { GrowthService } from "./growth.service";

@Controller("growth")
export class GrowthController {
  constructor(private readonly growthService: GrowthService) {}

  @Get("subscriptions/:txRef")
  getMembershipHub(@Param("txRef") txRef: string) {
    return this.growthService.getMembershipHub(txRef);
  }

  @Patch("subscriptions/:txRef/digest")
  updateDigestPreference(
    @Param("txRef") txRef: string,
    @Body() dto: UpdateDigestPreferenceDto
  ) {
    return this.growthService.updateDigestPreference(txRef, dto);
  }

  @Post("subscriptions/:txRef/referral-code")
  ensureReferralCode(@Param("txRef") txRef: string) {
    return this.growthService.ensureReferralCode(txRef);
  }

  @Get("referrals/:code")
  registerReferralVisit(
    @Param("code") code: string,
    @Query("email") email?: string
  ) {
    return this.growthService.registerReferralVisit(code, email);
  }
}
