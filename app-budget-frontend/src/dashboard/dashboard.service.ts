import { Injectable } from '@nestjs/common';
import { ExpenseService } from '../expense/expense.service';
import { BudgetService } from '../budget/budget.service';
import { SalaryService } from '../salary/salary.service';

@Injectable()
export class DashboardService {
  constructor(
    private expenseService: ExpenseService,
    private budgetService: BudgetService,
    private salaryService: SalaryService,
  ) {}

  /**
   * Récupérer le tableau de bord complet du mois actuel
   */
  async getCurrentMonthDashboard(userId: number) {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    return this.getMonthDashboard(userId, month, year);
  }

  /**
   * Récupérer le tableau de bord d'un mois spécifique
   */
  async getMonthDashboard(userId: number, month: number, year: number) {
    // Récupérer le salaire du mois
    const salary = await this.salaryService.findByMonth(userId, month, year);

    // Récupérer le total des dépenses
    const totalExpenses = await this.expenseService.getTotalForMonth(
      userId,
      month,
      year,
    );

    // Récupérer les dépenses par catégorie
    const expensesByCategory = await this.expenseService.getTotalByCategory(
      userId,
      month,
      year,
    );

    // Récupérer les top 5 dépenses
    const topExpenses = await this.expenseService.getTopExpenses(
      userId,
      month,
      year,
      5,
    );

    // Récupérer les budgets du mois
    const budgets = await this.budgetService.findByMonth(userId, month, year);

    // Récupérer les alertes actives
    const alerts = await this.budgetService.getAlerts(userId, true); // Seulement non lues

    // Calculer le budget restant
    const budgetRemaining = salary ? salary.amount - totalExpenses : 0;
    const budgetPercentage = salary ? (totalExpenses / salary.amount) * 100 : 0;

    return {
      month,
      year,
      salary: salary ? salary.amount : null,
      totalExpenses: Math.round(totalExpenses * 100) / 100,
      budgetRemaining: Math.round(budgetRemaining * 100) / 100,
      budgetPercentage: Math.round(budgetPercentage * 100) / 100,
      budgetStatus: this.getBudgetStatus(budgetPercentage),
      expensesByCategory,
      topExpenses,
      budgets,
      alerts: alerts.filter(
        (a) => a.month === month && a.year === year,
      ),
    };
  }

  /**
   * Récupérer la comparaison sur les 6 derniers mois
   */
  async getMonthlyComparison(userId: number, numberOfMonths: number = 6) {
    const now = new Date();
    const comparisons = [];

    for (let i = 0; i < numberOfMonths; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = date.getMonth() + 1;
      const year = date.getFullYear();

      const salary = await this.salaryService.findByMonth(userId, month, year);
      const totalExpenses = await this.expenseService.getTotalForMonth(
        userId,
        month,
        year,
      );
      const expensesByCategory = await this.expenseService.getTotalByCategory(
        userId,
        month,
        year,
      );

      const budgetRemaining = salary ? salary.amount - totalExpenses : 0;

      comparisons.push({
        month,
        year,
        monthName: this.getMonthName(month),
        salary: salary ? salary.amount : 0,
        totalExpenses: Math.round(totalExpenses * 100) / 100,
        budgetRemaining: Math.round(budgetRemaining * 100) / 100,
        topCategory: this.getTopCategory(expensesByCategory),
      });
    }

    return comparisons.reverse(); // Du plus ancien au plus récent
  }

  /**
   * Récupérer les statistiques annuelles
   */
  async getYearlyStats(userId: number, year: number) {
    const months = [];
    let totalExpensesYear = 0;
    const categoryTotals: { [key: string]: number } = {};

    for (let month = 1; month <= 12; month++) {
      const totalExpenses = await this.expenseService.getTotalForMonth(
        userId,
        month,
        year,
      );
      const expensesByCategory = await this.expenseService.getTotalByCategory(
        userId,
        month,
        year,
      );

      totalExpensesYear += totalExpenses;

      // Accumuler les totaux par catégorie
      expensesByCategory.forEach((cat) => {
        if (!categoryTotals[cat.categoryName]) {
          categoryTotals[cat.categoryName] = 0;
        }
        categoryTotals[cat.categoryName] += cat.total;
      });

      months.push({
        month,
        monthName: this.getMonthName(month),
        total: Math.round(totalExpenses * 100) / 100,
      });
    }

    // Trouver le mois avec le plus de dépenses
    const maxMonth = months.reduce((prev, current) =>
      prev.total > current.total ? prev : current,
    );

    // Convertir categoryTotals en tableau
    const categoryBreakdown = Object.entries(categoryTotals).map(
      ([name, total]) => ({
        categoryName: name,
        total: Math.round(total * 100) / 100,
        percentage:
          Math.round((total / totalExpensesYear) * 10000) / 100,
      }),
    );

    return {
      year,
      totalExpenses: Math.round(totalExpensesYear * 100) / 100,
      averageMonthly:
        Math.round((totalExpensesYear / 12) * 100) / 100,
      monthlyBreakdown: months,
      categoryBreakdown,
      maxExpenseMonth: maxMonth,
    };
  }

  /**
   * Calculer le solde disponible (après objectif d'épargne optionnel)
   */
  async getAvailableBalance(
    userId: number,
    month: number,
    year: number,
    savingsGoal: number = 0,
  ) {
    const salary = await this.salaryService.findByMonth(userId, month, year);
    const totalExpenses = await this.expenseService.getTotalForMonth(
      userId,
      month,
      year,
    );

    if (!salary) {
      return {
        available: 0,
        message: 'Aucun salaire enregistré pour ce mois',
      };
    }

    const budgetRemaining = salary.amount - totalExpenses;
    const available = budgetRemaining - savingsGoal;

    return {
      salary: salary.amount,
      totalExpenses: Math.round(totalExpenses * 100) / 100,
      budgetRemaining: Math.round(budgetRemaining * 100) / 100,
      savingsGoal,
      available: Math.round(available * 100) / 100,
      status: available >= 0 ? 'positive' : 'negative',
    };
  }

  /**
   * Obtenir le nom du mois
   */
  private getMonthName(month: number): string {
    const months = [
      'Janvier',
      'Février',
      'Mars',
      'Avril',
      'Mai',
      'Juin',
      'Juillet',
      'Août',
      'Septembre',
      'Octobre',
      'Novembre',
      'Décembre',
    ];
    return months[month - 1];
  }

  /**
   * Obtenir la catégorie avec le plus de dépenses
   */
  private getTopCategory(
    expensesByCategory: any[],
  ): { name: string; total: number } | null {
    if (expensesByCategory.length === 0) return null;

    const top = expensesByCategory.reduce((prev, current) =>
      prev.total > current.total ? prev : current,
    );

    return {
      name: top.categoryName,
      total: top.total,
    };
  }

  /**
   * Déterminer le statut du budget global
   */
  private getBudgetStatus(percentage: number): string {
    if (percentage < 70) return 'excellent';
    if (percentage < 80) return 'good';
    if (percentage < 90) return 'warning';
    if (percentage < 100) return 'danger';
    return 'critical';
  }
}