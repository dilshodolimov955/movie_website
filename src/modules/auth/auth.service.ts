import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { MailerService } from '../../common/mailer/mailer.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private mailerService: MailerService,
  ) {}

  private generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async register(dto: RegisterDto) {
    try {
      // Check if user already exists
      const existingUser = await this.prisma.user.findFirst({
        where: {
          OR: [
            { email: dto.email },
            { username: dto.username },
          ],
        },
      });

      if (existingUser) {
        if (existingUser.email === dto.email) {
          throw new ConflictException('Bu email allaqachon ro\'yxatdan o\'tgan');
        } else {
          throw new ConflictException('Bu foydalanuvchi nomi allaqachon olingan');
        }
      }

      const hashedPassword = await bcrypt.hash(dto.password, 10);

      // Create unverified user
      const user = await this.prisma.user.create({
        data: {
          username: dto.username,
          email: dto.email,
          passwordHash: hashedPassword,
          isVerified: false,
          profile: {
            create: {},
          },
        },
        include: {
          profile: true,
        },
      });

      // Generate and send OTP
      const otp = this.generateOtp();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      await this.prisma.otp.create({
        data: {
          userId: user.id,
          code: otp,
          expiresAt,
        },
      });

      // Send OTP to email
      const emailSent = await this.mailerService.sendOtpEmail(user.email, otp);

      return {
        success: true,
        message: 'OTP kodi email orqali yuborildi. Iltimos, 10 daqiqa ichida tasdiqlang',
        data: {
          user_id: user.id,
          email: user.email,
          email_sent: emailSent,
        },
      };
    } catch (error) {
      // Handle Prisma unique constraint errors
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          const target = error.meta?.target as string[];
          if (target && target.includes('email')) {
            throw new ConflictException('Bu email allaqachon ro\'yxatdan o\'tgan');
          } else if (target && target.includes('username')) {
            throw new ConflictException('Bu foydalanuvchi nomi allaqachon olingan');
          }
          throw new ConflictException('Bu ma\'lumot allaqachon mavjud');
        }
      }
      // Re-throw known exceptions (ConflictException, BadRequestException, etc.)
      if (error instanceof (ConflictException as any).constructor || 
          error instanceof BadRequestException) {
        throw error;
      }
      // Log and throw generic error
      console.error('Register error:', error);
      throw new BadRequestException('Ro\'yxatdan o\'tishda xato yuz berdi. Iltimos qayta urinib ko\'ring');
    }
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new BadRequestException('Foydalanuvchi topilmadi');
    }

    if (user.isVerified) {
      throw new BadRequestException('Bu email allaqachon tasdiqlangan');
    }

    // Find valid OTP
    const otp = await this.prisma.otp.findFirst({
      where: {
        userId: user.id,
        code: dto.code,
        isUsed: false,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (!otp) {
      throw new BadRequestException('OTP kodi notog\'ri yoki muddati tugagan');
    }

    // Mark user as verified and OTP as used
    await this.prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true },
    });

    await this.prisma.otp.update({
      where: { id: otp.id },
      data: { isUsed: true },
    });

    // Send welcome email
    await this.mailerService.sendWelcomeEmail(user.email, user.username);

    return {
      success: true,
      message: 'Email muvaffaqiyatli tasdiqlandi. Endi kirish imkoniyatiga ega bolasiz',
      data: {
        user_id: user.id,
        email: user.email,
        verified: true,
      },
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: {
        subscriptions: {
          include: { plan: true },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!user) {
      throw new BadRequestException('Foydalanuvchi topilmadi');
    }

    if (!user.isVerified) {
      throw new BadRequestException('Email tasdiqlangan emas. Iltimos, OTP orqali tasdiqlang');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new BadRequestException('Parol notog\'ri');
    }

    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    const activeSubscription = user.subscriptions[0];

    return {
      success: true,
      message: 'Muvaffaqiyatli kirildi',
      data: {
        user_id: user.id,
        username: user.username,
        role: user.role,
        subscription: {
          plan_name: activeSubscription?.plan?.name || 'Free',
          expires_at: activeSubscription?.endDate || null,
        },
      },
      token,
    };
  }

  async logout() {
    return {
      success: true,
      message: 'Muvaffaqiyatli tizimdan chiqildi',
    };
  }

  async validateUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    return user;
  }

  async resendOtp(email: string) {
    try {
      // Find user by email
      const user = await this.prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        throw new BadRequestException('Bu email orqali ro\'yxatdan o\'tilmagan');
      }

      if (user.isVerified) {
        throw new BadRequestException('Bu email allaqachon tasdiqlangan');
      }

      // Check if user has recent OTP requests (to prevent spam)
      const recentOtp = await this.prisma.otp.findFirst({
        where: {
          userId: user.id,
          createdAt: {
            gt: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      if (recentOtp) {
        throw new BadRequestException('Iltimos, 2 daqiqadan keyin yana urinib ko\'ring');
      }

      // Generate new OTP
      const newOtp = this.generateOtp();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Delete old OTPs
      await this.prisma.otp.deleteMany({
        where: {
          userId: user.id,
          isUsed: false,
        },
      });

      // Create new OTP
      await this.prisma.otp.create({
        data: {
          userId: user.id,
          code: newOtp,
          expiresAt,
        },
      });

      // Send OTP to email
      const emailSent = await this.mailerService.sendOtpEmail(user.email, newOtp);

      return {
        success: true,
        message: 'OTP kodi qayta email orqali yuborildi',
        data: {
          email: user.email,
          email_sent: emailSent,
        },
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      console.error('Resend OTP error:', error);
      throw new BadRequestException('OTP qayta yuborishda xato yuz berdi. Iltimos qayta urinib ko\'ring');
    }
  }
}
