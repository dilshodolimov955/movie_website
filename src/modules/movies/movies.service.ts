import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';

@Injectable()
export class MoviesService {
  constructor(private prisma: PrismaService) {}

  async getMovies(
    page: number = 1,
    limit: number = 20,
    category?: string,
    search?: string,
    subscription_type?: string,
  ) {
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (subscription_type) {
      where.subscriptionType = subscription_type.toUpperCase();
    }

    if (category) {
      where.categories = {
        some: {
          category: {
            slug: category,
          },
        },
      };
    }

    const [movies, total] = await Promise.all([
      this.prisma.movie.findMany({
        where,
        skip,
        take: limit,
        include: {
          categories: {
            include: {
              category: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.movie.count({ where }),
    ]);

    return {
      success: true,
      data: {
        movies: movies.map((movie) => ({
          id: movie.id,
          title: movie.title,
          slug: movie.slug,
          poster_url: movie.posterUrl,
          release_year: movie.releaseYear,
          rating: movie.rating,
          subscription_type: movie.subscriptionType,
          categories: movie.categories.map((mc) => mc.category.name),
        })),
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      },
    };
  }

  async getMovieBySlug(slug: string, userId?: string) {
    const movie = await this.prisma.movie.findUnique({
      where: { slug },
      include: {
        categories: {
          include: {
            category: true,
          },
        },
        files: true,
        reviews: {
          select: {
            rating: true,
          },
        },
      },
    });

    if (!movie) {
      throw new Error('Kino topilmadi');
    }

    let isFavorite = false;
    if (userId) {
      const favorite = await this.prisma.favorite.findUnique({
        where: {
          userId_movieId: {
            userId,
            movieId: movie.id,
          },
        },
      });
      isFavorite = !!favorite;
    }

    const averageRating =
      movie.reviews.length > 0
        ? movie.reviews.reduce((sum, r) => sum + r.rating, 0) / movie.reviews.length
        : 0;

    return {
      success: true,
      data: {
        id: movie.id,
        title: movie.title,
        slug: movie.slug,
        description: movie.description,
        release_year: movie.releaseYear,
        duration_minutes: movie.durationMinutes,
        poster_url: movie.posterUrl,
        rating: movie.rating,
        subscription_type: movie.subscriptionType,
        view_count: movie.viewCount,
        is_favorite: isFavorite,
        categories: movie.categories.map((mc) => mc.category.name),
        files: movie.files.map((f) => ({
          quality: f.quality.replace('QUALITY_', ''),
          language: f.language,
        })),
        reviews: {
          average_rating: parseFloat(averageRating.toFixed(1)),
          count: movie.reviews.length,
        },
      },
    };
  }

  async createMovie(userId: string, dto: CreateMovieDto) {
    const slug = this.generateSlug(dto.title);

    const movie = await this.prisma.movie.create({
      data: {
        title: dto.title,
        slug,
        description: dto.description,
        releaseYear: dto.release_year,
        durationMinutes: dto.duration_minutes,
        subscriptionType: (dto.subscription_type?.toUpperCase() || 'FREE') as any,
        posterUrl: dto.poster_url,
        createdById: userId,
        categories: {
          create: dto.category_ids?.map((categoryId) => ({
            categoryId,
          })),
        },
      },
      include: {
        categories: {
          include: { category: true },
        },
      },
    });

    return {
      success: true,
      message: 'Yangi kino muvaffaqiyatli qo\'shildi',
      data: {
        id: movie.id,
        title: movie.title,
        slug: movie.slug,
        created_at: movie.createdAt,
      },
    };
  }

  async updateMovie(movieId: string, dto: UpdateMovieDto) {
    const slug = dto.title ? this.generateSlug(dto.title) : undefined;

    const movie = await this.prisma.movie.update({
      where: { id: movieId },
      data: {
        title: dto.title,
        slug,
        description: dto.description,
        subscriptionType: dto.subscription_type ? (dto.subscription_type.toUpperCase() as any) : undefined,
        categories: dto.category_ids
          ? {
              deleteMany: {},
              create: dto.category_ids.map((categoryId) => ({
                categoryId,
              })),
            }
          : undefined,
      },
    });

    return {
      success: true,
      message: 'Kino muvaffaqiyatli yangilandi',
      data: {
        id: movie.id,
        title: movie.title,
        updated_at: new Date(),
      },
    };
  }

  async deleteMovie(movieId: string) {
    await this.prisma.movie.delete({
      where: { id: movieId },
    });

    return {
      success: true,
      message: 'Kino muvaffaqiyatli o\'chirildi',
    };
  }

  async uploadMovieFile(
    movieId: string,
    fileUrl: string,
    quality: string,
    language: string,
  ) {
    const qualityMap: any = {
      '240p': 'QUALITY_240P',
      '360p': 'QUALITY_360P',
      '480p': 'QUALITY_480P',
      '720p': 'QUALITY_720P',
      '1080p': 'QUALITY_1080P',
      '4k': 'QUALITY_4K',
    };

    const file = await this.prisma.movieFile.create({
      data: {
        movieId,
        fileUrl,
        quality: qualityMap[quality.toLowerCase()] || 'QUALITY_720P',
        language,
      },
    });

    return {
      success: true,
      message: 'Kino fayli muvaffaqiyatli yuklandi',
      data: {
        id: file.id,
        movie_id: file.movieId,
        quality: file.quality.replace('QUALITY_', ''),
        language: file.language,
        file_url: file.fileUrl,
      },
    };
  }

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }
}
