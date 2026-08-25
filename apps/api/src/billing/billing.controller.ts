import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
  UseGuards
} from "@nestjs/common";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import type { AuthenticatedUser } from "../auth/types/authenticated-user.type";
import { EditorialRole } from "../cms/enums/editorial-role.enum";
import { BillingService } from "./billing.service";
import { CreateCheckoutSessionDto } from "./dto/create-checkout-session.dto";
import { ManualOverrideSubscriptionDto } from "./dto/manual-override-subscription.dto";

@Controller("billing")
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get("plans")
  listPlans() {
    return this.billingService.listPlans();
  }

  @Post("checkout")
  createCheckout(@Body() dto: CreateCheckoutSessionDto) {
    return this.billingService.createCheckoutSession(dto);
  }

  @Get("transactions/:txRef")
  getTransaction(@Param("txRef") txRef: string) {
    return this.billingService.getTransactionSummary(txRef);
  }

  @Get("chapa/callback")
  handleCallback(
    @Query("tx_ref") txRef?: string,
    @Query("trx_ref") trxRef?: string
  ) {
    return this.billingService.handleChapaCallback(txRef ?? trxRef);
  }

  @Post("chapa/webhook")
  handleWebhook(
    @Body() payload: Record<string, unknown>,
    @Headers("chapa-signature") chapaSignature?: string,
    @Headers("x-chapa-signature") xChapaSignature?: string
  ) {
    return this.billingService.handleWebhook(payload, {
      chapaSignature,
      xChapaSignature
    });
  }

  @Post("transactions/:txRef/verify")
  verifyTransaction(@Param("txRef") txRef: string) {
    return this.billingService.verifyTransaction(txRef);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(EditorialRole.MANAGING_EDITOR, EditorialRole.ADMIN)
  @Get("subscriptions")
  listSubscriptions() {
    return this.billingService.listSubscriptions();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(EditorialRole.MANAGING_EDITOR, EditorialRole.ADMIN)
  @Get("subscriptions/:subscriptionId")
  getSubscriptionDetail(@Param("subscriptionId") subscriptionId: string) {
    return this.billingService.getSubscriptionDetail(subscriptionId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(EditorialRole.MANAGING_EDITOR, EditorialRole.ADMIN)
  @Patch("subscriptions/:subscriptionId/override")
  overrideSubscription(
    @Param("subscriptionId") subscriptionId: string,
    @Body() dto: ManualOverrideSubscriptionDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    if (!subscriptionId) {
      throw new BadRequestException("Subscription id is required.");
    }

    return this.billingService.manualOverrideSubscription(subscriptionId, dto, user);
  }
}
