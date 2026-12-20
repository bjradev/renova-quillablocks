import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { PollarService, type PollarIdentity } from './pollar.service.js';

type AuthenticatedRequest = Request & { identity?: PollarIdentity };

/** Exige una sesión válida de Pollar. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly pollar: PollarService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const [scheme, token] = request.headers.authorization?.split(' ') ?? [];
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException('Inicia sesión para continuar.');
    }
    request.identity = await this.pollar.verify(token);
    return true;
  }
}

export const Identity = createParamDecorator(
  (_data: unknown, context: ExecutionContext) =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().identity,
);
