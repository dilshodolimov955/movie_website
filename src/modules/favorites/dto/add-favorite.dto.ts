import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddFavoriteDto {
  @ApiProperty({
    example: 'clj1234567890abcdef',
    description: 'Movie ID',
  })
  @IsString()
  movie_id: string;
}
