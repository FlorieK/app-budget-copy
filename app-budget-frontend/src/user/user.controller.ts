import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
  UseInterceptors,
  ClassSerializerInterceptor,
} from '@nestjs/common';
import { UserService } from './user.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from './entities/user.entity';

@Controller('user')
@UseGuards(JwtAuthGuard) // Protège toutes les routes du controller
@UseInterceptors(ClassSerializerInterceptor) // Exclut les champs marqués @Exclude
export class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   * GET /api/user/profile
   * Récupérer le profil de l'utilisateur connecté
   */
  @Get('profile')
  async getProfile(@CurrentUser() user: User) {
    return this.userService.getProfile(user.id);
  }

  /**
   * PATCH /api/user/profile
   * Modifier le profil de l'utilisateur connecté
   */
  @Patch('profile')
  async updateProfile(
    @CurrentUser() user: User,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    return this.userService.updateProfile(user.id, updateProfileDto);
  }
}