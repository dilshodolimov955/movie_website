import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private allowedRoles: string[]) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Foydalanuvchi malumoti topilmadi');
    }

    if (!this.allowedRoles.includes(user.role)) {
      throw new ForbiddenException('Sizda bu amalni bajarish uchun ruxsat yoq');
    }

    return true;
  }
}
