import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from '../expense/entities/expense.entity';
import { Category } from '../category/entities/category.entity';

interface TrendAnalysis {
  trend: 'increasing' | 'decreasing' | 'stable';
  percentage: number;
  prediction: number;
}

interface CategoryInsight {
  categoryId: number;
  categoryName: string;
  totalSpent: number;
  averagePerExpense: number;
  transactionCount: number;
  percentageOfTotal: number;
  trend: TrendAnalysis;
}

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Expense)
    private expenseRepository: Repository<Expense>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  /**
   * Analyse des tendances de dépenses sur une période
   */
  async analyzeTrends(
    userId: number,
    startMonth: number,
    startYear: number,
    endMonth: number,
    endYear: number,
  ) {
    const months = this.getMonthsBetween(
      startYear,
      startMonth,
      endYear,
      endMonth,
    );

    const monthlyData = await Promise.all(
      months.map(async ({ month, year }) => {
        const total = await this.getTotalForMonth(userId, month, year);
        const byCategory = await this.getByCategory(userId, month, year);

        return {
          month,
          year,
          monthLabel: this.getMonthLabel(month, year),
          total,
          byCategory,
        };
      }),
    );

    // Calculer la tendance globale
    const globalTrend = this.calculateTrend(
      monthlyData.map((d) => d.total),
    );

    // Prédiction pour le mois suivant
    const prediction = this.predictNextMonth(
      monthlyData.map((d) => d.total),
    );

    return {
      period: {
        start: { month: startMonth, year: startYear },
        end: { month: endMonth, year: endYear },
      },
      monthlyData,
      globalTrend,
      prediction: {
        nextMonth: this.getNextMonth(endMonth, endYear),
        estimatedTotal: Math.round(prediction * 100) / 100,
        confidence: this.calculateConfidence(monthlyData.map((d) => d.total)),
      },
    };
  }

  /**
   * Insights détaillés par catégorie
   */
  async getCategoryInsights(
    userId: number,
    month: number,
    year: number,
  ): Promise<CategoryInsight[]> {
    const categories = await this.categoryRepository.find({
      where: { userId },
    });

    const insights = await Promise.all(
      categories.map(async (category) => {
        const expenses = await this.expenseRepository.find({
          where: {
            userId,
            categoryId: category.id,
            date: this.getDateRange(month, year),
          },
        });

        const totalSpent = expenses.reduce(
          (sum, exp) => sum + Number(exp.amount),
          0,
        );
        const transactionCount = expenses.length;
        const averagePerExpense =
          transactionCount > 0 ? totalSpent / transactionCount : 0;

        // Calculer la tendance sur les 3 derniers mois
        const trend = await this.calculateCategoryTrend(
          userId,
          category.id,
          month,
          year,
        );

        return {
          categoryId: category.id,
          categoryName: category.name,
          categoryColor: category.color,
          totalSpent: Math.round(totalSpent * 100) / 100,
          averagePerExpense: Math.round(averagePerExpense * 100) / 100,
          transactionCount,
          percentageOfTotal: 0, // Sera calculé après
          trend,
        };
      }),
    );

    // Calculer le pourcentage du total
    const totalAllCategories = insights.reduce(
      (sum, ins) => sum + ins.totalSpent,
      0,
    );

    return insights
      .map((insight) => ({
        ...insight,
        percentageOfTotal:
          totalAllCategories > 0
            ? Math.round((insight.totalSpent / totalAllCategories) * 10000) /
              100
            : 0,
      }))
      .sort((a, b) => b.totalSpent - a.totalSpent);
  }

  /**
   * Analyse des habitudes de dépenses (jour de la semaine, heure, etc.)
   */
  async analyzeSpendingPatterns(userId: number, month: number, year: number) {
    const expenses = await this.expenseRepository.find({
      where: {
        userId,
        date: this.getDateRange(month, year),
      },
      relations: ['category'],
    });

    // Analyse par jour de la semaine
    const byDayOfWeek = this.groupByDayOfWeek(expenses);

    // Analyse par semaine du mois
    const byWeekOfMonth = this.groupByWeekOfMonth(expenses);

    // Dépenses récurrentes détectées
    const recurringExpenses = await this.detectRecurringExpenses(
      userId,
      month,
      year,
    );

    // Dépenses inhabituelles (outliers)
    const unusualExpenses = this.detectUnusualExpenses(expenses);

    return {
      byDayOfWeek,
      byWeekOfMonth,
      recurringExpenses,
      unusualExpenses,
      totalExpenses: expenses.length,
      averageExpenseAmount:
        expenses.length > 0
          ? Math.round(
              (expenses.reduce((sum, exp) => sum + Number(exp.amount), 0) /
                expenses.length) *
                100,
            ) / 100
          : 0,
    };
  }

  /**
   * Comparaison détaillée entre deux périodes
   */
  async comparePeriods(
    userId: number,
    period1: { month: number; year: number },
    period2: { month: number; year: number },
  ) {
    const [data1, data2] = await Promise.all([
      this.getPeriodData(userId, period1.month, period1.year),
      this.getPeriodData(userId, period2.month, period2.year),
    ]);

    const totalDifference = data2.total - data1.total;
    const percentageChange =
      data1.total > 0 ? (totalDifference / data1.total) * 100 : 0;

    // Comparer par catégorie
    const categoryComparison = this.compareCategoryData(
      data1.byCategory,
      data2.byCategory,
    );

    return {
      period1: {
        ...period1,
        label: this.getMonthLabel(period1.month, period1.year),
        total: data1.total,
        transactionCount: data1.transactionCount,
      },
      period2: {
        ...period2,
        label: this.getMonthLabel(period2.month, period2.year),
        total: data2.total,
        transactionCount: data2.transactionCount,
      },
      comparison: {
        totalDifference: Math.round(totalDifference * 100) / 100,
        percentageChange: Math.round(percentageChange * 100) / 100,
        trend: totalDifference > 0 ? 'increasing' : 'decreasing',
        categoryComparison,
      },
    };
  }

  /**
   * Objectifs d'épargne et recommandations
   */
  async getSavingsRecommendations(
    userId: number,
    month: number,
    year: number,
    currentSalary: number,
    savingsGoal: number,
  ) {
    const insights = await this.getCategoryInsights(userId, month, year);
    const totalSpent = insights.reduce((sum, ins) => sum + ins.totalSpent, 0);
    const remaining = currentSalary - totalSpent;
    const savingsNeeded = savingsGoal - remaining;

    // Identifier les catégories où réduire
    const recommendations = insights
      .filter((ins) => ins.totalSpent > 0)
      .map((ins) => {
        const potentialSaving = ins.totalSpent * 0.1; // 10% de réduction suggérée
        return {
          category: ins.categoryName,
          currentSpending: ins.totalSpent,
          suggestedReduction: Math.round(potentialSaving * 100) / 100,
          newBudget: Math.round((ins.totalSpent - potentialSaving) * 100) / 100,
          priority:
            ins.percentageOfTotal > 20 && ins.trend.trend === 'increasing'
              ? 'high'
              : ins.percentageOfTotal > 10
              ? 'medium'
              : 'low',
        };
      })
      .sort((a, b) => b.suggestedReduction - a.suggestedReduction);

    return {
      currentSituation: {
        salary: currentSalary,
        spent: totalSpent,
        remaining,
        savingsGoal,
        canAchieveGoal: remaining >= savingsGoal,
      },
      recommendations: recommendations.slice(0, 5), // Top 5
      totalPotentialSavings: Math.round(
        recommendations.reduce((sum, r) => sum + r.suggestedReduction, 0) *
          100,
      ) / 100,
    };
  }

  // ===== Méthodes utilitaires =====

  private async getTotalForMonth(
    userId: number,
    month: number,
    year: number,
  ): Promise<number> {
    const result = await this.expenseRepository
      .createQueryBuilder('expense')
      .select('SUM(expense.amount)', 'total')
      .where('expense.userId = :userId', { userId })
      .andWhere('MONTH(expense.date) = :month', { month })
      .andWhere('YEAR(expense.date) = :year', { year })
      .getRawOne();

    return parseFloat(result.total) || 0;
  }

  private async getByCategory(userId: number, month: number, year: number) {
    const result = await this.expenseRepository
      .createQueryBuilder('expense')
      .leftJoin('expense.category', 'category')
      .select('category.name', 'categoryName')
      .addSelect('SUM(expense.amount)', 'total')
      .where('expense.userId = :userId', { userId })
      .andWhere('MONTH(expense.date) = :month', { month })
      .andWhere('YEAR(expense.date) = :year', { year })
      .groupBy('category.id')
      .getRawMany();

    return result.map((r) => ({
      category: r.categoryName,
      total: parseFloat(r.total),
    }));
  }

  private getMonthsBetween(
    startYear: number,
    startMonth: number,
    endYear: number,
    endMonth: number,
  ) {
    const months = [];
    let currentYear = startYear;
    let currentMonth = startMonth;

    while (
      currentYear < endYear ||
      (currentYear === endYear && currentMonth <= endMonth)
    ) {
      months.push({ month: currentMonth, year: currentYear });

      currentMonth++;
      if (currentMonth > 12) {
        currentMonth = 1;
        currentYear++;
      }
    }

    return months;
  }

  private calculateTrend(values: number[]): TrendAnalysis {
    if (values.length < 2) {
      return { trend: 'stable', percentage: 0, prediction: values[0] || 0 };
    }

    const first = values[0];
    const last = values[values.length - 1];
    const difference = last - first;
    const percentage = first > 0 ? (difference / first) * 100 : 0;

    let trend: 'increasing' | 'decreasing' | 'stable';
    if (Math.abs(percentage) < 5) {
      trend = 'stable';
    } else if (percentage > 0) {
      trend = 'increasing';
    } else {
      trend = 'decreasing';
    }

    return {
      trend,
      percentage: Math.round(percentage * 100) / 100,
      prediction: this.predictNextMonth(values),
    };
  }

  private predictNextMonth(values: number[]): number {
    if (values.length === 0) return 0;
    if (values.length === 1) return values[0];

    // Moyenne mobile simple
    const recentValues = values.slice(-3);
    const average =
      recentValues.reduce((sum, val) => sum + val, 0) / recentValues.length;

    // Ajuster avec la tendance
    const trend =
      values.length >= 2 ? values[values.length - 1] - values[values.length - 2] : 0;

    return Math.max(0, average + trend * 0.5);
  }

  private calculateConfidence(values: number[]): 'low' | 'medium' | 'high' {
    if (values.length < 3) return 'low';

    // Calculer la variance
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance =
      values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) /
      values.length;
    const standardDeviation = Math.sqrt(variance);
    const coefficientOfVariation = mean > 0 ? standardDeviation / mean : 0;

    if (coefficientOfVariation < 0.1) return 'high';
    if (coefficientOfVariation < 0.3) return 'medium';
    return 'low';
  }

  private async calculateCategoryTrend(
    userId: number,
    categoryId: number,
    currentMonth: number,
    currentYear: number,
  ): Promise<TrendAnalysis> {
    const months = [];
    for (let i = 2; i >= 0; i--) {
      const date = new Date(currentYear, currentMonth - 1 - i, 1);
      months.push({ month: date.getMonth() + 1, year: date.getFullYear() });
    }

    const totals = await Promise.all(
      months.map(async ({ month, year }) => {
        const result = await this.expenseRepository
          .createQueryBuilder('expense')
          .select('SUM(expense.amount)', 'total')
          .where('expense.userId = :userId', { userId })
          .andWhere('expense.categoryId = :categoryId', { categoryId })
          .andWhere('MONTH(expense.date) = :month', { month })
          .andWhere('YEAR(expense.date) = :year', { year })
          .getRawOne();

        return parseFloat(result.total) || 0;
      }),
    );

    return this.calculateTrend(totals);
  }

  private getDateRange(month: number, year: number): any {
    // Pour TypeORM Between
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);
    return { $gte: startDate, $lte: endDate };
  }

  private groupByDayOfWeek(expenses: Expense[]) {
    const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const grouped = new Array(7).fill(0).map((_, i) => ({
      day: days[i],
      total: 0,
      count: 0,
    }));

    expenses.forEach((exp) => {
      const dayIndex = new Date(exp.date).getDay();
      grouped[dayIndex].total += Number(exp.amount);
      grouped[dayIndex].count++;
    });

    return grouped.map((g) => ({
      ...g,
      total: Math.round(g.total * 100) / 100,
      average: g.count > 0 ? Math.round((g.total / g.count) * 100) / 100 : 0,
    }));
  }

  private groupByWeekOfMonth(expenses: Expense[]) {
    const weeks = [1, 2, 3, 4, 5].map((week) => ({
      week,
      total: 0,
      count: 0,
    }));

    expenses.forEach((exp) => {
      const date = new Date(exp.date);
      const day = date.getDate();
      const weekIndex = Math.ceil(day / 7) - 1;
      if (weekIndex >= 0 && weekIndex < 5) {
        weeks[weekIndex].total += Number(exp.amount);
        weeks[weekIndex].count++;
      }
    });

    return weeks.map((w) => ({
      ...w,
      total: Math.round(w.total * 100) / 100,
    }));
  }

  private async detectRecurringExpenses(
    userId: number,
    month: number,
    year: number,
  ) {
    // Rechercher des dépenses similaires sur les 3 derniers mois
    const expenses = await this.expenseRepository.find({
      where: { userId },
      relations: ['category'],
    });

    // Grouper par description similaire et montant proche
    const recurring = [];
    const descriptions = new Map<string, Expense[]>();

    expenses.forEach((exp) => {
      const key = exp.description.toLowerCase().trim();
      if (!descriptions.has(key)) {
        descriptions.set(key, []);
      }
      descriptions.get(key).push(exp);
    });

    descriptions.forEach((exps, desc) => {
      if (exps.length >= 2) {
        const amounts = exps.map((e) => Number(e.amount));
        const avgAmount =
          amounts.reduce((sum, a) => sum + a, 0) / amounts.length;
        const variance =
          amounts.reduce((sum, a) => sum + Math.pow(a - avgAmount, 2), 0) /
          amounts.length;

        // Si la variance est faible, c'est probablement récurrent
        if (variance < avgAmount * 0.1) {
          recurring.push({
            description: desc,
            averageAmount: Math.round(avgAmount * 100) / 100,
            frequency: exps.length,
            category: exps[0].category.name,
          });
        }
      }
    });

    return recurring.slice(0, 5); // Top 5
  }

  private detectUnusualExpenses(expenses: Expense[]) {
    if (expenses.length < 3) return [];

    const amounts = expenses.map((e) => Number(e.amount));
    const mean = amounts.reduce((sum, a) => sum + a, 0) / amounts.length;
    const stdDev = Math.sqrt(
      amounts.reduce((sum, a) => sum + Math.pow(a - mean, 2), 0) /
        amounts.length,
    );

    // Dépenses à plus de 2 écarts-types de la moyenne
    return expenses
      .filter((exp) => Math.abs(Number(exp.amount) - mean) > 2 * stdDev)
      .map((exp) => ({
        id: exp.id,
        amount: Number(exp.amount),
        description: exp.description,
        date: exp.date,
        category: exp.category.name,
        deviationFromAverage:
          Math.round(((Number(exp.amount) - mean) / mean) * 10000) / 100,
      }))
      .slice(0, 5);
  }

  private async getPeriodData(userId: number, month: number, year: number) {
    const total = await this.getTotalForMonth(userId, month, year);
    const byCategory = await this.getByCategory(userId, month, year);

    const expenses = await this.expenseRepository.find({
      where: {
        userId,
        date: this.getDateRange(month, year),
      },
    });

    return {
      total: Math.round(total * 100) / 100,
      transactionCount: expenses.length,
      byCategory,
    };
  }

  private compareCategoryData(data1: any[], data2: any[]) {
    const allCategories = new Set([
      ...data1.map((d) => d.category),
      ...data2.map((d) => d.category),
    ]);

    return Array.from(allCategories).map((category) => {
      const period1 = data1.find((d) => d.category === category);
      const period2 = data2.find((d) => d.category === category);

      const total1 = period1?.total || 0;
      const total2 = period2?.total || 0;
      const difference = total2 - total1;
      const percentageChange = total1 > 0 ? (difference / total1) * 100 : 0;

      return {
        category,
        period1Total: Math.round(total1 * 100) / 100,
        period2Total: Math.round(total2 * 100) / 100,
        difference: Math.round(difference * 100) / 100,
        percentageChange: Math.round(percentageChange * 100) / 100,
        trend: difference > 0 ? 'increasing' : 'decreasing',
      };
    });
  }

  private getMonthLabel(month: number, year: number): string {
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
    return `${months[month - 1]} ${year}`;
  }

  private getNextMonth(month: number, year: number) {
    if (month === 12) {
      return { month: 1, year: year + 1 };
    }
    return { month: month + 1, year };
  }
}