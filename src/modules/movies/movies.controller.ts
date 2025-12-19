import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { MoviesService } from './movies.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('api/movies')
export class MoviesController {
  constructor(private moviesService: MoviesService) {}

  @Get()
  async getMovies(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('subscription_type') subscription_type?: string,
  ) {
    return this.moviesService.getMovies(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
      category,
      search,
      subscription_type,
    );
  }

  @Get(':slug')
  async getMovieBySlug(
    @Param('slug') slug: string,
    @Request() req?: any,
  ) {
    const userId = req?.user?.userId;
    return this.moviesService.getMovieBySlug(slug, userId);
  }

  @Post('admin')
  @UseGuards(JwtAuthGuard)
  async createMovie(
    @Request() req: any,
    @Body() dto: CreateMovieDto,
  ) {
    return this.moviesService.createMovie(req.user.userId, dto);
  }

  @Put('admin/:movieId')
  @UseGuards(JwtAuthGuard)
  async updateMovie(
    @Param('movieId') movieId: string,
    @Body() dto: UpdateMovieDto,
  ) {
    return this.moviesService.updateMovie(movieId, dto);
  }

  @Delete('admin/:movieId')
  @UseGuards(JwtAuthGuard)
  async deleteMovie(@Param('movieId') movieId: string) {
    return this.moviesService.deleteMovie(movieId);
  }

  @Post('admin/:movieId/files')
  @UseGuards(JwtAuthGuard)
  async uploadMovieFile(
    @Param('movieId') movieId: string,
    @Body()
    body: {
      file_url: string;
      quality: string;
      language: string;
    },
  ) {
    return this.moviesService.uploadMovieFile(
      movieId,
      body.file_url,
      body.quality,
      body.language,
    );
  }
}
