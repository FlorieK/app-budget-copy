import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Guard JWT pour protéger les routes
 * Utilisation: @UseGuards(JwtAuthGuard) sur les controllers ou méthodes
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}