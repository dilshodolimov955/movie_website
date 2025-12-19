import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async createReview(userId: string, movieId: string, dto: CreateReviewDto) {
    const review = await this.prisma.review.create({
      data: {
        userId,
        movieId,
        rating: dto.rating,
        comment: dto.comment,
      },
      include: {
        user: true,
      },
    });

    return {
      success: true,
      message: 'Sharh muvaffaqiyatli qo\'shildi',
      data: {
        id: review.id,
        user: {
          id: review.user.id,
          username: review.user.username,
        },
        movie_id: review.movieId,
        rating: review.rating,
        comment: review.comment,
        created_at: review.createdAt,
      },
    };
  }

  async deleteReview(userId: string, reviewId: string) {
    const review = await this.prisma.review.findUnique({
      where: { id: reviewId },
    });

    if (!review) {
      throw new Error('Sharh topilmadi');
    }

    if (review.userId !== userId) {
      throw new Error('Siz faqat o\'z sharhingizni o\'chira olasiz');
    }

    await this.prisma.review.delete({
      where: { id: reviewId },
    });

    return {
      success: true,
      message: 'Sharh muvaffaqiyatli o\'chirildi',
    };
  }

  async getMovieReviews(movieId: string) {
    const reviews = await this.prisma.review.findMany({
      where: { movieId },
      include: {
        user: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const averageRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0;

    return {
      success: true,
      data: {
        reviews: reviews.map((review) => ({
          id: review.id,
          user: {
            id: review.user.id,
            username: review.user.username,
          },
          rating: review.rating,
          comment: review.comment,
          created_at: review.createdAt,
        })),
        average_rating: parseFloat(averageRating.toFixed(1)),
        count: reviews.length,
      },
    };
  }
}
