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
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('api/movies/:movieId/reviews')
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  @Get()
  async getReviews(@Param('movieId') movieId: string) {
    return this.reviewsService.getMovieReviews(movieId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async createReview(
    @Param('movieId') movieId: string,
    @Request() req: any,
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewsService.createReview(req.user.userId, movieId, dto);
  }

  @Delete(':reviewId')
  @UseGuards(JwtAuthGuard)
  async deleteReview(
    @Param('reviewId') reviewId: string,
    @Request() req: any,
  ) {
    return this.reviewsService.deleteReview(req.user.userId, reviewId);
  }
}
