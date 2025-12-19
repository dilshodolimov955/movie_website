import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { PurchaseSubscriptionDto } from './dto/purchase-subscription.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('api/subscription')
export class SubscriptionsController {
  constructor(private subscriptionsService: SubscriptionsService) {}

  @Get('plans')
  async getPlans() {
    return this.subscriptionsService.getPlans();
  }

  @Post('purchase')
  @UseGuards(JwtAuthGuard)
  async purchaseSubscription(
    @Request() req: any,
    @Body() dto: PurchaseSubscriptionDto,
  ) {
    return this.subscriptionsService.purchaseSubscription(req.user.userId, dto);
  }

  @Get('active')
  @UseGuards(JwtAuthGuard)
  async getUserSubscription(@Request() req: any) {
    return this.subscriptionsService.getUserSubscription(req.user.userId);
  }
}
