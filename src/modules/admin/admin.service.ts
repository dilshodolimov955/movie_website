import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getMovies(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [movies, total] = await Promise.all([
      this.prisma.movie.findMany({
        skip,
        take: limit,
        include: {
          createdBy: true,
          reviews: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.movie.count(),
    ]);

    return {
      success: true,
      data: {
        movies: movies.map((movie) => ({
          id: movie.id,
          title: movie.title,
          slug: movie.slug,
          release_year: movie.releaseYear,
          subscription_type: movie.subscriptionType,
          view_count: movie.viewCount,
          review_count: movie.reviews.length,
          created_at: movie.createdAt,
          created_by: movie.createdBy.username,
        })),
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getManagementStats() {
    const [totalUsers, totalMovies, totalReviews, totalSubscriptions] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.movie.count(),
      this.prisma.review.count(),
      this.prisma.userSubscription.count(),
    ]);

    return {
      success: true,
      data: {
        total_users: totalUsers,
        total_movies: totalMovies,
        total_reviews: totalReviews,
        active_subscriptions: totalSubscriptions,
      },
    };
  }
}
