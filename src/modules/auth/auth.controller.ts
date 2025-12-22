import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

@ApiTags('Authentication')
@Controller('api/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiOperation({
    summary: 'Register yangi user',
    description: 'Email orqali yangi user ro\'yxatdan otadi va OTP kodi yuboriladi',
  })
  @ApiResponse({
    status: 201,
    description: 'OTP kodi email orqali yuborildi',
    schema: {
      example: {
        success: true,
        message: 'OTP kodi email orqali yuborildi',
        data: {
          user_id: 'uuid',
          email: 'user@example.com',
          email_sent: true,
        },
      },
    },
  })
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('verify-otp')
  @ApiOperation({
    summary: 'OTP kodi bilan emailni tasdiqlash',
    description: 'User register qilgandan keyin emailga yuborilgan OTP kodi orqali emailni tasdiqlaydi',
  })
  @ApiResponse({
    status: 200,
    description: 'Email muvaffaqiyatli tasdiqlandi',
    schema: {
      example: {
        success: true,
        message: 'Email muvaffaqiyatli tasdiqlandi',
        data: {
          user_id: 'uuid',
          email: 'user@example.com',
          verified: true,
        },
      },
    },
  })
  async verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.authService.verifyOtp(dto);
  }

  @Post('login')
  @ApiOperation({
    summary: 'User login',
    description: 'Email va parol bilan login qiladi va JWT token qaytaradi',
  })
  @ApiResponse({
    status: 200,
    description: 'Muvaffaqiyatli login',
    schema: {
      example: {
        success: true,
        message: 'Muvaffaqiyatli kirildi',
        data: {
          user_id: 'uuid',
          username: 'john_doe',
          role: 'USER',
          subscription: {
            plan_name: 'Free',
            expires_at: null,
          },
        },
        token: 'eyJhbGciOiJIUzI1NiIs...',
      },
    },
  })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('resend-otp')
  @ApiOperation({
    summary: 'OTP kodini qayta yuborish',
    description: 'Foydalanuvchi emailga yangi OTP kodi yuborishni so\'rashi mumkin',
  })
  @ApiResponse({
    status: 200,
    description: 'OTP kodi qayta yuborildi',
    schema: {
      example: {
        success: true,
        message: 'OTP kodi email orqali qayta yuborildi',
        data: {
          email: 'user@example.com',
          email_sent: true,
        },
      },
    },
  })
  async resendOtp(@Body() dto: { email: string }) {
    return this.authService.resendOtp(dto.email);
  }

  @Post('logout')
  @ApiOperation({
    summary: 'User logout',
    description: 'Tizimdan chiqish',
  })
  @ApiResponse({
    status: 200,
    description: 'Muvaffaqiyatli logout',
  })
  async logout() {
    return this.authService.logout();
  }
}
