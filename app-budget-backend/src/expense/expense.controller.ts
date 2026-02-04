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
} from '@nestjs/common';
import { ExpenseService } from './expense.service';
import { BudgetService } from '../budget/budget.service';
import { CreateExpenseDto, UpdateExpenseDto, FilterExpenseDto } from './dto/expense.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';

@Controller('expenses')
@UseGuards(JwtAuthGuard)
export class ExpenseController {
  constructor(
    private readonly expenseService: ExpenseService,
    private readonly budgetService: BudgetService,
  ) {}

  /**
   * POST /api/expenses
   * Créer une nouvelle dépense
   */
  @Post()
  async create(
    @CurrentUser() user: User,
    @Body() createExpenseDto: CreateExpenseDto,
  ) {
    const expense = await this.expenseService.create(user.id, createExpenseDto);

    // Déclencher la vérification des alertes
    const date = new Date(createExpenseDto.date);
    const month = date.getMonth() + 1;
    const year = date.getFullYear();

    await this.budgetService.checkBudgetAlerts(
      user.id,
      createExpenseDto.categoryId,
      month,
      year,
    );
    await this.budgetService.checkSalaryAlerts(user.id, month, year);

    return expense;
  }

  /**
   * GET /api/expenses
   * Récupérer toutes les dépenses avec filtres et pagination
   */
  @Get()
  async findAll(
    @CurrentUser() user: User,
    @Query() filters: FilterExpenseDto,
  ) {
    return this.expenseService.findAll(user.id, filters);
  }

  /**
   * GET /api/expenses/top
   * Récupérer les plus grosses dépenses du mois
   */
  @Get('top')
  async getTopExpenses(
    @CurrentUser() user: User,
    @Query('month', ParseIntPipe) month: number,
    @Query('year', ParseIntPipe) year: number,
    @Query('limit') limit?: number,
  ) {
    return this.expenseService.getTopExpenses(
      user.id,
      month,
      year,
      limit ? parseInt(limit as any) : 5,
    );
  }

  /**
   * GET /api/expenses/by-category
   * Récupérer le total par catégorie
   */
  @Get('by-category')
  async getTotalByCategory(
    @CurrentUser() user: User,
    @Query('month', ParseIntPipe) month: number,
    @Query('year', ParseIntPipe) year: number,
  ) {
    return this.expenseService.getTotalByCategory(user.id, month, year);
  }

  /**
   * GET /api/expenses/:id
   * Récupérer une dépense spécifique
   */
  @Get(':id')
  async findOne(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.expenseService.findOne(user.id, id);
  }

  /**
   * PATCH /api/expenses/:id
   * Modifier une dépense
   */
  @Patch(':id')
  async update(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateExpenseDto: UpdateExpenseDto,
  ) {
    const expense = await this.expenseService.update(user.id, id, updateExpenseDto);

    // Revérifier les alertes après modification
    const date = new Date(expense.date);
    const month = date.getMonth() + 1;
    const year = date.getFullYear();

    await this.budgetService.checkBudgetAlerts(
      user.id,
      expense.categoryId,
      month,
      year,
    );
    await this.budgetService.checkSalaryAlerts(user.id, month, year);

    return expense;
  }

  /**
   * DELETE /api/expenses/:id
   * Supprimer une dépense
   */
  @Delete(':id')
  async remove(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const expense = await this.expenseService.findOne(user.id, id);
    const date = new Date(expense.date);
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    const categoryId = expense.categoryId;

    await this.expenseService.remove(user.id, id);

    // Revérifier les alertes après suppression
    await this.budgetService.checkBudgetAlerts(user.id, categoryId, month, year);
    await this.budgetService.checkSalaryAlerts(user.id, month, year);

    return { message: 'Dépense supprimée avec succès' };
  }
}