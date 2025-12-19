import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfileService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    const profile = await this.prisma.profile.findUnique({
      where: { userId },
    });

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('Foydalanuvchi topilmadi');
    }

    return {
      success: true,
      data: {
        user_id: user.id,
        full_name: profile?.fullName || null,
        phone: profile?.phone || null,
        country: profile?.country || null,
        created_at: profile?.createdAt,
        avatar_url: user.avatarUrl,
      },
    };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const profile = await this.prisma.profile.update({
      where: { userId },
      data: {
        fullName: dto.full_name,
        phone: dto.phone,
        country: dto.country,
      },
    });

    return {
      success: true,
      message: 'Profil muvaffaqiyatli yangilandi',
      data: {
        user_id: userId,
        full_name: profile.fullName,
        phone: profile.phone,
        country: profile.country,
        updated_at: new Date(),
      },
    };
  }
}
