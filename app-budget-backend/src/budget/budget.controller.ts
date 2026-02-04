import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
  ParseBoolPipe,
} from '@nestjs/common';
import { BudgetService } from './budget.service';
import { CreateBudgetDto, UpdateBudgetDto } from './dto/budget.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';

@Controller('budgets')
@UseGuards(JwtAuthGuard)
export class BudgetController {
  constructor(private readonly budgetService: BudgetService) {}

  /**
   * POST /api/budgets
   * Créer un nouveau budget
   */
  @Post()
  async create(
    @CurrentUser() user: User,
    @Body() createBudgetDto: CreateBudgetDto,
  ) {
    return this.budgetService.create(user.id, createBudgetDto);
  }

  /**
   * GET /api/budgets
   * Récupérer tous les budgets
   */
  @Get()
  async findAll(@CurrentUser() user: User) {
    return this.budgetService.findAll(user.id);
  }

  /**
   * GET /api/budgets/month
   * Récupérer les budgets d'un mois spécifique avec dépenses réelles
   */
  @Get('month')
  async findByMonth(
    @CurrentUser() user: User,
    @Query('month', ParseIntPipe) month: number,
    @Query('year', ParseIntPipe) year: number,
  ) {
    return this.budgetService.findByMonth(user.id, month, year);
  }

  /**
   * GET /api/budgets/:id
   * Récupérer un budget spécifique
   */
  @Get(':id')
  async findOne(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.budgetService.findOne(user.id, id);
  }

  /**
   * PATCH /api/budgets/:id
   * Modifier un budget
   */
  @Patch(':id')
  async update(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBudgetDto: UpdateBudgetDto,
  ) {
    return this.budgetService.update(user.id, id, updateBudgetDto);
  }

  /**
   * DELETE /api/budgets/:id
   * Supprimer un budget
   */
  @Delete(':id')
  async remove(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
  ) {
    await this.budgetService.remove(user.id, id);
    return { message: 'Budget supprimé avec succès' };
  }
}

@Controller('alerts')
@UseGuards(JwtAuthGuard)
export class AlertController {
  constructor(private readonly budgetService: BudgetService) {}

  /**
   * GET /api/alerts
   * Récupérer toutes les alertes
   */
  @Get()
  async getAlerts(
    @CurrentUser() user: User,
    @Query('onlyUnread', ParseBoolPipe) onlyUnread?: boolean,
  ) {
    return this.budgetService.getAlerts(user.id, onlyUnread || false);
  }

  /**
   * PATCH /api/alerts/:id/read
   * Marquer une alerte comme lue
   */
  @Patch(':id/read')
  async markAsRead(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.budgetService.markAlertAsRead(user.id, id);
  }

  /**
   * PATCH /api/alerts/read-all
   * Marquer toutes les alertes comme lues
   */
  @Patch('read-all')
  async markAllAsRead(@CurrentUser() user: User) {
    await this.budgetService.markAllAlertsAsRead(user.id);
    return { message: 'Toutes les alertes ont été marquées comme lues' };
  }
}