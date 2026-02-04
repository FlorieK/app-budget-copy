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
  Query,
} from '@nestjs/common';
import { SalaryService } from './salary.service';
import { CreateSalaryDto, UpdateSalaryDto } from './dto/salary.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';

@Controller('salary')
@UseGuards(JwtAuthGuard) // Protège toutes les routes
export class SalaryController {
  constructor(private readonly salaryService: SalaryService) {}

  /**
   * POST /api/salary
   * Enregistrer un nouveau salaire mensuel
   */
  @Post()
  async create(
    @CurrentUser() user: User,
    @Body() createSalaryDto: CreateSalaryDto,
  ) {
    return this.salaryService.create(user.id, createSalaryDto);
  }

  /**
   * GET /api/salary/current
   * Récupérer le salaire du mois actuel
   */
  @Get('current')
  async getCurrentMonth(@CurrentUser() user: User) {
    const salary = await this.salaryService.getCurrentMonthSalary(user.id);

    if (!salary) {
      return {
        message: 'Aucun salaire enregistré pour le mois actuel',
        salary: null,
      };
    }

    return salary;
  }

  /**
   * GET /api/salary/history
   * Récupérer l'historique de tous les salaires
   */
  @Get('history')
  async getHistory(@CurrentUser() user: User) {
    return this.salaryService.getHistory(user.id);
  }

  /**
   * GET /api/salary/year/:year
   * Récupérer les salaires d'une année spécifique
   */
  @Get('year/:year')
  async getByYear(
    @CurrentUser() user: User,
    @Param('year', ParseIntPipe) year: number,
  ) {
    return this.salaryService.getByYear(user.id, year);
  }

  /**
   * GET /api/salary/:id
   * Récupérer un salaire spécifique
   */
  @Get(':id')
  async findOne(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.salaryService.findOne(user.id, id);
  }

  /**
   * PATCH /api/salary/:id
   * Modifier un salaire existant
   */
  @Patch(':id')
  async update(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSalaryDto: UpdateSalaryDto,
  ) {
    return this.salaryService.update(user.id, id, updateSalaryDto);
  }

  /**
   * DELETE /api/salary/:id
   * Supprimer un salaire
   */
  @Delete(':id')
  async remove(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
  ) {
    await this.salaryService.remove(user.id, id);
    return { message: 'Salaire supprimé avec succès' };
  }
}