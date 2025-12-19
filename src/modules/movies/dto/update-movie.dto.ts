import { IsString, IsOptional, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateMovieDto {
  @ApiProperty({
    example: 'The Matrix Reloaded',
    description: 'Movie title',
    required: false,
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({
    example: 'Neo and his allies race against time to save the city',
    description: 'Movie description',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: 'PREMIUM',
    description: 'Subscription type',
    required: false,
  })
  @IsOptional()
  @IsString()
  subscription_type?: string;

  @ApiProperty({
    example: ['action', 'sci-fi'],
    description: 'Category IDs',
    isArray: true,
    required: false,
  })
  @IsOptional()
  @IsArray()
  category_ids?: string[];
}
