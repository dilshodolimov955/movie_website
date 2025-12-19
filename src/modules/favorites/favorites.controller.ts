import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { FavoritesService } from './favorites.service';
import { AddFavoriteDto } from './dto/add-favorite.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('api/favorites')
@UseGuards(JwtAuthGuard)
export class FavoritesController {
  constructor(private favoritesService: FavoritesService) {}

  @Get()
  async getFavorites(@Request() req: any) {
    return this.favoritesService.getFavorites(req.user.userId);
  }

  @Post()
  async addFavorite(
    @Request() req: any,
    @Body() dto: AddFavoriteDto,
  ) {
    return this.favoritesService.addFavorite(req.user.userId, dto);
  }

  @Delete(':movieId')
  async removeFavorite(
    @Request() req: any,
    @Param('movieId') movieId: string,
  ) {
    return this.favoritesService.removeFavorite(req.user.userId, movieId);
  }
}
