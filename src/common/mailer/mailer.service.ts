import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailerService {
  private transporter: nodemailer.Transport;
  private isProduction: boolean;

  constructor() {
    this.isProduction = process.env.NODE_ENV === 'production';
    
    // Gmail credentials mavjud bo'lsa, ularni ishlatamiz
    if (this.isProduction && process.env.SMTP_USER && process.env.SMTP_PASS) {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    } else {
      // Development uchun test email transporter ishlatamiz (Ethereal Email)
      this.createTestTransporter();
    }
  }

  private async createTestTransporter() {
    try {
      // Ethereal email account yaratamiz (free test email service)
      const testAccount = await nodemailer.createTestAccount();
      this.transporter = nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      console.log('✅ Test email service configured (Ethereal Email)');
    } catch (error) {
      console.warn('⚠️ Test email creation failed, using console logging');
      // Fallback: console'ga log qilamiz
      this.transporter = null;
    }
  }

  async sendOtpEmail(email: string, otp: string): Promise<boolean> {
    try {
      // Agar transporter yo'q bo'lsa, console'ga log qilamiz
      if (!this.transporter) {
        console.log(`
╔════════════════════════════════════════════════════════════╗
║                    🔐 OTP CODE (TEST MODE)                 ║
╠════════════════════════════════════════════════════════════╣
║ Email: ${email}
║ OTP Code: ${otp}
║ Valid for: 10 minutes
╚════════════════════════════════════════════════════════════╝
        `);
        return true;
      }

      const info = await this.transporter.sendMail({
        from: process.env.SMTP_FROM || 'noreply@kinoworld.uz',
        to: email,
        subject: '🔐 Sizning OTP kodi - Kinolar Sayti',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Email Tasdiqlash</h2>
            <p>Salom!</p>
            <p>Kinolar saytiga ro'yxatdan o'tish uchun quyidagi OTP kodi ishlatib oling:</p>
            <div style="background: #f0f0f0; padding: 20px; border-radius: 5px; text-align: center; margin: 20px 0;">
              <h1 style="color: #007bff; margin: 0; letter-spacing: 2px;">${otp}</h1>
            </div>
            <p><strong>⏰ Bu kod 10 daqiqaga tugaydi</strong></p>
            <p>Agar siz bu arizani bermagansiz, ushbu xabarni e'tiborsiz qoldiring.</p>
            <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
            <p style="color: #666; font-size: 12px;">
              © 2025 Kinolar Sayti. Barcha huquqlar himoyalangan.
            </p>
          </div>
        `,
      });

      // Test email preview URL'ni ko'rsatamiz
      if (process.env.NODE_ENV !== 'production') {
        const previewUrl = nodemailer.getTestMessageUrl(info);
        if (previewUrl) {
          console.log(`📧 Email preview: ${previewUrl}`);
        }
      }

      console.log('✅ OTP email sent successfully to', email);
      return true;
    } catch (error) {
      console.error('❌ Email jo\'natishda xato:', error.message);
      // Xato bo'lsada, OTP ni console'ga log qilamiz
      console.log(`
╔════════════════════════════════════════════════════════════╗
║                    🔐 OTP CODE (FALLBACK)                  ║
╠════════════════════════════════════════════════════════════╣
║ Email: ${email}
║ OTP Code: ${otp}
║ Valid for: 10 minutes
╚════════════════════════════════════════════════════════════╝
      `);
      return true; // OTP ni qayta urinish uchun true qaytaramiz
    }
  }

  async sendWelcomeEmail(email: string, username: string): Promise<boolean> {
    try {
      if (!this.transporter) {
        console.log(`
╔════════════════════════════════════════════════════════════╗
║                   ✅ WELCOME EMAIL (TEST MODE)             ║
╠════════════════════════════════════════════════════════════╣
║ Email: ${email}
║ Username: ${username}
║ Status: Muvaffaqiyatli qayd qilindi
╚════════════════════════════════════════════════════════════╝
        `);
        return true;
      }

      const info = await this.transporter.sendMail({
        from: process.env.SMTP_FROM || 'noreply@kinoworld.uz',
        to: email,
        subject: '✅ Kinolar saytiga xush kelibsiz!',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Salom, ${username}! 🎬</h2>
            <p>Kinolar saytiga muvaffaqiyatli ro'yxatdan o'tdingiz.</p>
            <p>Endi siz:</p>
            <ul>
              <li>Millionlab kinolarni tomosha qila olasiz</li>
              <li>Sevgan kinolaringizni sevimlilarga qo'sha olasiz</li>
              <li>Kinolar haqida sharhlash va baholash imkoniyati</li>
              <li>Xususiy tavsiyalarni olish imkoniyati</li>
            </ul>
            <p>Batafsil ma'lumot uchun <a href="https://kinoworld.uz" style="color: #007bff;">Kinolar Saytiga</a> tashrif buyuring.</p>
            <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
            <p style="color: #666; font-size: 12px;">
              © 2025 Kinolar Sayti. Barcha huquqlar himoyalangan.
            </p>
          </div>
        `,
      });

      if (process.env.NODE_ENV !== 'production') {
        const previewUrl = nodemailer.getTestMessageUrl(info);
        if (previewUrl) {
          console.log(`📧 Email preview: ${previewUrl}`);
        }
      }

      console.log('✅ Welcome email sent to', email);
      return true;
    } catch (error) {
      console.error('❌ Xush kelibsiz xatida xato:', error.message);
      return true;
    }
  }
}
