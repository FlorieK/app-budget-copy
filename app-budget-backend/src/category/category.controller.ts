import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';

@Controller('categories')
@UseGuards(JwtAuthGuard)
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  /**
   * GET /api/categories
   * Récupérer toutes les catégories de l'utilisateur
   */
  @Get()
  async findAll(@CurrentUser() user: User) {
    // Si l'utilisateur n'a pas de catégories, initialiser les catégories par défaut
    const hasCategories = await this.categoryService.hasCategories(user.id);
    if (!hasCategories) {
      return this.categoryService.initializeDefaultCategories(user.id);
    }

    return this.categoryService.findAll(user.id);
  }

  /**
   * POST /api/categories
   * Créer une nouvelle catégorie personnalisée
   */
  @Post()
  async create(
    @CurrentUser() user: User,
    @Body() createCategoryDto: CreateCategoryDto,
  ) {
    return this.categoryService.create(user.id, createCategoryDto);
  }

  /**
   * GET /api/categories/:id
   * Récupérer une catégorie spécifique
   */
  @Get(':id')
  async findOne(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.categoryService.findOne(user.id, id);
  }

  /**
   * PATCH /api/categories/:id
   * Modifier une catégorie
   */
  @Patch(':id')
  async update(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoryService.update(user.id, id, updateCategoryDto);
  }

  /**
   * DELETE /api/categories/:id
   * Supprimer une catégorie
   */
  @Delete(':id')
  async remove(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
  ) {
    await this.categoryService.remove(user.id, id);
    return { message: 'Catégorie supprimée avec succès' };
  }
}