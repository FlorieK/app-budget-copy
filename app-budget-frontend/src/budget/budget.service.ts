import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Budget } from './entities/budget.entity';
import { Alert, AlertType } from './entities/alert.entity';
import { CreateBudgetDto, UpdateBudgetDto } from './dto/budget.dto';
import { CategoryService } from '../category/category.service';
import { ExpenseService } from '../expense/expense.service';
import { SalaryService } from '../salary/salary.service';

@Injectable()
export class BudgetService {
  constructor(
    @InjectRepository(Budget)
    private budgetRepository: Repository<Budget>,
    @InjectRepository(Alert)
    private alertRepository: Repository<Alert>,
    private categoryService: CategoryService,
    private expenseService: ExpenseService,
    private salaryService: SalaryService,
  ) {}

  /**
   * Créer un budget pour une catégorie
   */
  async create(userId: number, createBudgetDto: CreateBudgetDto): Promise<Budget> {
    const { amount, month, year, categoryId } = createBudgetDto;

    // Vérifier que la catégorie existe
    await this.categoryService.findOne(userId, categoryId);

    // Vérifier qu'un budget n'existe pas déjà pour cette catégorie/mois/année
    const existingBudget = await this.budgetRepository.findOne({
      where: { userId, categoryId, month, year },
    });

    if (existingBudget) {
      throw new ConflictException(
        `Un budget existe déjà pour cette catégorie en ${month}/${year}`,
      );
    }

    const budget = this.budgetRepository.create({
      amount,
      month,
      year,
      categoryId,
      userId,
    });

    const savedBudget = await this.budgetRepository.save(budget);

    // Vérifier immédiatement les alertes
    await this.checkBudgetAlerts(userId, categoryId, month, year);

    return savedBudget;
  }

  /**
   * Récupérer tous les budgets d'un utilisateur
   */
  async findAll(userId: number) {
    return this.budgetRepository.find({
      where: { userId },
      relations: ['category'],
      order: { year: 'DESC', month: 'DESC' },
    });
  }

  /**
   * Récupérer les budgets d'un mois spécifique
   */
  async findByMonth(userId: number, month: number, year: number) {
    const budgets = await this.budgetRepository.find({
      where: { userId, month, year },
      relations: ['category'],
    });

    // Enrichir avec les dépenses réelles
    const enrichedBudgets = await Promise.all(
      budgets.map(async (budget) => {
        const spent = await this.expenseService.getTotalForCategoryAndMonth(
          userId,
          budget.categoryId,
          month,
          year,
        );

        const remaining = budget.amount - spent;
        const percentage = (spent / budget.amount) * 100;

        return {
          ...budget,
          spent,
          remaining,
          percentage: Math.round(percentage * 100) / 100,
          status: this.getBudgetStatus(percentage),
        };
      }),
    );

    return enrichedBudgets;
  }

  /**
   * Récupérer un budget spécifique
   */
  async findOne(userId: number, budgetId: number): Promise<Budget> {
    const budget = await this.budgetRepository.findOne({
      where: { id: budgetId, userId },
      relations: ['category'],
    });

    if (!budget) {
      throw new NotFoundException('Budget non trouvé');
    }

    return budget;
  }

  /**
   * Mettre à jour un budget
   */
  async update(
    userId: number,
    budgetId: number,
    updateBudgetDto: UpdateBudgetDto,
  ): Promise<Budget> {
    const budget = await this.findOne(userId, budgetId);

    Object.assign(budget, updateBudgetDto);
    const updatedBudget = await this.budgetRepository.save(budget);

    // Revérifier les alertes après modification
    await this.checkBudgetAlerts(userId, budget.categoryId, budget.month, budget.year);

    return updatedBudget;
  }

  /**
   * Supprimer un budget
   */
  async remove(userId: number, budgetId: number): Promise<void> {
    const budget = await this.findOne(userId, budgetId);
    await this.budgetRepository.remove(budget);
  }

  /**
   * Vérifier et créer les alertes de budget pour une catégorie
   */
  async checkBudgetAlerts(
    userId: number,
    categoryId: number,
    month: number,
    year: number,
  ): Promise<void> {
    const budget = await this.budgetRepository.findOne({
      where: { userId, categoryId, month, year },
      relations: ['category'],
    });

    if (!budget) return;

    const spent = await this.expenseService.getTotalForCategoryAndMonth(
      userId,
      categoryId,
      month,
      year,
    );

    const percentage = (spent / budget.amount) * 100;

    // Alerte à 80%
    if (percentage >= 80 && !budget.alert80Triggered) {
      await this.createAlert({
        userId,
        type: AlertType.BUDGET_80,
        message: `Attention : Vous avez atteint 80% du budget "${budget.category.name}" (${spent.toFixed(2)} / ${budget.amount})`,
        categoryId,
        month,
        year,
      });

      budget.alert80Triggered = true;
      await this.budgetRepository.save(budget);
    }

    // Alerte à 100%
    if (percentage >= 100 && !budget.alert100Triggered) {
      await this.createAlert({
        userId,
        type: AlertType.BUDGET_100,
        message: `Alerte : Budget "${budget.category.name}" dépassé ! (${spent.toFixed(2)} / ${budget.amount})`,
        categoryId,
        month,
        year,
      });

      budget.alert100Triggered = true;
      await this.budgetRepository.save(budget);
    }

    // Réinitialiser les alertes si le montant repasse en dessous
    if (percentage < 80 && budget.alert80Triggered) {
      budget.alert80Triggered = false;
      await this.budgetRepository.save(budget);
    }

    if (percentage < 100 && budget.alert100Triggered) {
      budget.alert100Triggered = false;
      await this.budgetRepository.save(budget);
    }
  }

  /**
   * Vérifier les alertes globales de salaire
   */
  async checkSalaryAlerts(userId: number, month: number, year: number): Promise<void> {
    const salary = await this.salaryService.findByMonth(userId, month, year);
    if (!salary) return;

    const totalExpenses = await this.expenseService.getTotalForMonth(userId, month, year);
    const percentage = (totalExpenses / salary.amount) * 100;

    // Vérifier si l'alerte 80% existe déjà
    const existing80Alert = await this.alertRepository.findOne({
      where: {
        userId,
        type: AlertType.SALARY_80,
        month,
        year,
      },
    });

    // Alerte à 80% du salaire
    if (percentage >= 80 && !existing80Alert) {
      await this.createAlert({
        userId,
        type: AlertType.SALARY_80,
        message: `Attention : Vos dépenses ont atteint 80% de votre salaire mensuel (${totalExpenses.toFixed(2)} / ${salary.amount})`,
        month,
        year,
      });
    }

    // Vérifier si l'alerte 100% existe déjà
    const existing100Alert = await this.alertRepository.findOne({
      where: {
        userId,
        type: AlertType.SALARY_100,
        month,
        year,
      },
    });

    // Alerte à 100% du salaire
    if (percentage >= 100 && !existing100Alert) {
      await this.createAlert({
        userId,
        type: AlertType.SALARY_100,
        message: `Alerte critique : Vos dépenses ont dépassé votre salaire mensuel ! (${totalExpenses.toFixed(2)} / ${salary.amount})`,
        month,
        year,
      });
    }
  }

  /**
   * Créer une alerte
   */
  private async createAlert(alertData: {
    userId: number;
    type: AlertType;
    message: string;
    categoryId?: number;
    month: number;
    year: number;
  }): Promise<Alert> {
    const alert = this.alertRepository.create(alertData);
    return this.alertRepository.save(alert);
  }

  /**
   * Récupérer toutes les alertes actives d'un utilisateur
   */
  async getAlerts(userId: number, onlyUnread: boolean = false) {
    const where: any = { userId };
    if (onlyUnread) {
      where.isRead = false;
    }

    return this.alertRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Marquer une alerte comme lue
   */
  async markAlertAsRead(userId: number, alertId: number): Promise<Alert> {
    const alert = await this.alertRepository.findOne({
      where: { id: alertId, userId },
    });

    if (!alert) {
      throw new NotFoundException('Alerte non trouvée');
    }

    alert.isRead = true;
    return this.alertRepository.save(alert);
  }

  /**
   * Marquer toutes les alertes comme lues
   */
  async markAllAlertsAsRead(userId: number): Promise<void> {
    await this.alertRepository.update({ userId, isRead: false }, { isRead: true });
  }

  /**
   * Déterminer le statut d'un budget
   */
  private getBudgetStatus(percentage: number): string {
    if (percentage < 70) return 'safe';
    if (percentage < 80) return 'warning';
    if (percentage < 100) return 'danger';
    return 'exceeded';
  }
}