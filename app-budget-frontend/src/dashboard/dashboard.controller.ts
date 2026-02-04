import {
  Controller,
  Get,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /**
   * GET /api/dashboard/current
   * Récupérer le tableau de bord du mois actuel
   */
  @Get('current')
  async getCurrentMonth(@CurrentUser() user: User) {
    return this.dashboardService.getCurrentMonthDashboard(user.id);
  }

  /**
   * GET /api/dashboard/month
   * Récupérer le tableau de bord d'un mois spécifique
   */
  @Get('month')
  async getMonth(
    @CurrentUser() user: User,
    @Query('month', ParseIntPipe) month: number,
    @Query('year', ParseIntPipe) year: number,
  ) {
    return this.dashboardService.getMonthDashboard(user.id, month, year);
  }

  /**
   * GET /api/dashboard/comparison
   * Comparaison sur les 6 derniers mois
   */
  @Get('comparison')
  async getComparison(
    @CurrentUser() user: User,
    @Query('months') months?: number,
  ) {
    const numberOfMonths = months ? parseInt(months as any) : 6;
    return this.dashboardService.getMonthlyComparison(user.id, numberOfMonths);
  }

  /**
   * GET /api/dashboard/yearly
   * Statistiques annuelles
   */
  @Get('yearly')
  async getYearlyStats(
    @CurrentUser() user: User,
    @Query('year', ParseIntPipe) year: number,
  ) {
    return this.dashboardService.getYearlyStats(user.id, year);
  }

  /**
   * GET /api/dashboard/available-balance
   * Calculer le solde disponible
   */
  @Get('available-balance')
  async getAvailableBalance(
    @CurrentUser() user: User,
    @Query('month', ParseIntPipe) month: number,
    @Query('year', ParseIntPipe) year: number,
    @Query('savingsGoal') savingsGoal?: number,
  ) {
    const goal = savingsGoal ? parseFloat(savingsGoal as any) : 0;
    return this.dashboardService.getAvailableBalance(
      user.id,
      month,
      year,
      goal,
    );
  }
}