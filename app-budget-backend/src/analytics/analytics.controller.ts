import {
  Controller,
  Get,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  /**
   * GET /api/analytics/trends
   * Analyse des tendances sur une période
   */
   @Get('trends')
  async analyzeTrends(
    @CurrentUser() user: User,
    @Query('startMonth', ParseIntPipe) startMonth: number,
    @Query('startYear', ParseIntPipe) startYear: number,
    @Query('endMonth', ParseIntPipe) endMonth: number,
    @Query('endYear', ParseIntPipe) endYear: number,
  ): Promise<any> {

    return await this.analyticsService.analyzeTrends(
      user.id,
      startMonth,
      startYear,
      endMonth,
      endYear,
    );
  }

  /**
   * GET /api/analytics/insights
   * Insights détaillés par catégorie
   */
  @Get('insights')
  async getCategoryInsights(
    @CurrentUser() user: User,
    @Query('month', ParseIntPipe) month: number,
    @Query('year', ParseIntPipe) year: number,
  ): Promise<any> {
    return await this.analyticsService.getCategoryInsights(user.id, month, year);
  }

  /**
   * GET /api/analytics/patterns
   * Analyse des habitudes de dépenses
   */
  @Get('patterns')
  async analyzeSpendingPatterns(
    @CurrentUser() user: User,
    @Query('month', ParseIntPipe) month: number,
    @Query('year', ParseIntPipe) year: number,
  ) {
    return this.analyticsService.analyzeSpendingPatterns(user.id, month, year);
  }

  /**
   * GET /api/analytics/compare
   * Comparaison entre deux périodes
   */
  @Get('compare')
  async comparePeriods(
    @CurrentUser() user: User,
    @Query('month1', ParseIntPipe) month1: number,
    @Query('year1', ParseIntPipe) year1: number,
    @Query('month2', ParseIntPipe) month2: number,
    @Query('year2', ParseIntPipe) year2: number,
  ) {
    return this.analyticsService.comparePeriods(
      user.id,
      { month: month1, year: year1 },
      { month: month2, year: year2 },
    );
  }

  /**
   * GET /api/analytics/savings-recommendations
   * Recommandations pour atteindre l'objectif d'épargne
   */
  @Get('savings-recommendations')
  async getSavingsRecommendations(
    @CurrentUser() user: User,
    @Query('month', ParseIntPipe) month: number,
    @Query('year', ParseIntPipe) year: number,
    @Query('salary', ParseIntPipe) salary: number,
    @Query('savingsGoal', ParseIntPipe) savingsGoal: number,
  ) {
    return this.analyticsService.getSavingsRecommendations(
      user.id,
      month,
      year,
      salary,
      savingsGoal,
    );
  }
}