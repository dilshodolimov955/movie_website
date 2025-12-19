import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AddFavoriteDto } from './dto/add-favorite.dto';

@Injectable()
export class FavoritesService {
  constructor(private prisma: PrismaService) {}

  async getFavorites(userId: string) {
    const favorites = await this.prisma.favorite.findMany({
      where: { userId },
      include: {
        movie: {
          include: {
            categories: {
              include: { category: true },
            },
          },
        },
      },
    });

    return {
      success: true,
      data: {
        movies: favorites.map((fav) => ({
          id: fav.movie.id,
          title: fav.movie.title,
          slug: fav.movie.slug,
          poster_url: fav.movie.posterUrl,
          release_year: fav.movie.releaseYear,
          rating: fav.movie.rating,
          subscription_type: fav.movie.subscriptionType,
        })),
        total: favorites.length,
      },
    };
  }

  async addFavorite(userId: string, dto: AddFavoriteDto) {
    const favorite = await this.prisma.favorite.create({
      data: {
        userId,
        movieId: dto.movie_id,
      },
      include: {
        movie: true,
      },
    });

    return {
      success: true,
      message: 'Kino sevimlilar ro\'yxatiga qo\'shildi',
      data: {
        id: favorite.id,
        movie_id: favorite.movieId,
        movie_title: favorite.movie.title,
        created_at: favorite.createdAt,
      },
    };
  }

  async removeFavorite(userId: string, movieId: string) {
    await this.prisma.favorite.delete({
      where: {
        userId_movieId: {
          userId,
          movieId,
        },
      },
    });

    return {
      success: true,
      message: 'Kino sevimlilar ro\'yxatidan o\'chirildi',
    };
  }
}
