import { IsString, IsOptional, IsArray, IsInt, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMovieDto {
  @ApiProperty({
    example: 'The Matrix',
    description: 'Movie title',
  })
  @IsString()
  title: string;

  @ApiProperty({
    example: 'A computer programmer discovers the reality is actually a simulated world',
    description: 'Movie description',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: 1999,
    description: 'Year of release',
  })
  @IsInt()
  release_year: number;

  @ApiProperty({
    example: 136,
    description: 'Duration in minutes',
  })
  @IsInt()
  duration_minutes: number;

  @ApiProperty({
    example: 'https://example.com/poster.jpg',
    description: 'Poster image URL',
    required: false,
  })
  @IsOptional()
  @IsString()
  poster_url?: string;

  @ApiProperty({
    example: 'PREMIUM',
    description: 'Subscription type required',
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
