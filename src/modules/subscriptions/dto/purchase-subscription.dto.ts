import { IsString, IsBoolean, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PurchaseSubscriptionDto {
  @ApiProperty({
    example: 'plan_premium_monthly',
    description: 'Subscription plan ID',
  })
  @IsString()
  plan_id: string;

  @ApiProperty({
    example: 'CARD',
    description: 'Payment method (CARD, PAYPAL, BANK_TRANSFER, CRYPTO)',
    enum: ['CARD', 'PAYPAL', 'BANK_TRANSFER', 'CRYPTO'],
  })
  @IsString()
  payment_method: string;

  @ApiProperty({
    example: true,
    description: 'Auto-renewal on expiry',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  auto_renew?: boolean;

  @ApiProperty({
    example: { card_number: '4111111111111111', cvv: '123' },
    description: 'Payment details',
    required: false,
  })
  @IsOptional()
  @IsObject()
  payment_details?: Record<string, any>;
}
