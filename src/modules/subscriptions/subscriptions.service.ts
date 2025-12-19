import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PurchaseSubscriptionDto } from './dto/purchase-subscription.dto';

@Injectable()
export class SubscriptionsService {
  constructor(private prisma: PrismaService) {}

  async getPlans() {
    const plans = await this.prisma.subscriptionPlan.findMany({
      where: { isActive: true },
    });

    return {
      success: true,
      data: plans.map((plan) => ({
        id: plan.id,
        name: plan.name,
        price: plan.price,
        duration_days: plan.durationDays,
        features: plan.features,
      })),
    };
  }

  async purchaseSubscription(userId: string, dto: PurchaseSubscriptionDto) {
    const plan = await this.prisma.subscriptionPlan.findUnique({
      where: { id: dto.plan_id },
    });

    if (!plan) {
      throw new Error('Obuna rejasi topilmadi');
    }

    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + plan.durationDays);

    const subscription = await this.prisma.userSubscription.create({
      data: {
        userId,
        planId: plan.id,
        status: 'ACTIVE',
        autoRenew: dto.auto_renew || false,
        endDate: plan.durationDays > 0 ? endDate : null,
      },
      include: {
        plan: true,
      },
    });

    const payment = await this.prisma.payment.create({
      data: {
        userSubscriptionId: subscription.id,
        amount: plan.price,
        paymentMethod: dto.payment_method as any,
        paymentDetails: dto.payment_details || {},
        status: 'COMPLETED',
        externalTransactionId: `txn_${Date.now()}`,
      },
    });

    return {
      success: true,
      message: 'Obuna muvaffaqiyatli sotib olindi',
      data: {
        subscription: {
          id: subscription.id,
          plan: {
            id: subscription.plan.id,
            name: subscription.plan.name,
          },
          start_date: subscription.startDate,
          end_date: subscription.endDate,
          status: subscription.status,
          auto_renew: subscription.autoRenew,
        },
        payment: {
          id: payment.id,
          amount: payment.amount,
          status: payment.status,
          external_transaction_id: payment.externalTransactionId,
          payment_method: payment.paymentMethod,
        },
      },
    };
  }

  async getUserSubscription(userId: string) {
    const subscription = await this.prisma.userSubscription.findFirst({
      where: { userId },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    });

    if (!subscription) {
      return {
        success: true,
        data: {
          plan_name: 'Free',
          expires_at: null,
        },
      };
    }

    return {
      success: true,
      data: {
        id: subscription.id,
        plan_name: subscription.plan.name,
        expires_at: subscription.endDate,
        status: subscription.status,
      },
    };
  }
}
