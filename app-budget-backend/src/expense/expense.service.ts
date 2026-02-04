import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Like } from 'typeorm';
import { Expense } from './entities/expense.entity';
import { CreateExpenseDto, UpdateExpenseDto, FilterExpenseDto } from './dto/expense.dto';
import { CategoryService } from '../category/category.service';

@Injectable()
export class ExpenseService {
  constructor(
    @InjectRepository(Expense)
    private expenseRepository: Repository<Expense>,
    private categoryService: CategoryService,
  ) {}

  /**
   * Créer une nouvelle dépense
   */
  async create(userId: number, createExpenseDto: CreateExpenseDto): Promise<Expense> {
    const { amount, description, date, categoryId } = createExpenseDto;

    // Vérifier que la catégorie existe et appartient à l'utilisateur
    await this.categoryService.findOne(userId, categoryId);

    const expense = this.expenseRepository.create({
      amount,
      description,
      date: new Date(date),
      categoryId,
      userId,
    });

    return this.expenseRepository.save(expense);
  }

  /**
   * Récupérer toutes les dépenses avec filtres et pagination
   */
  async findAll(userId: number, filters: FilterExpenseDto) {
    const {
      categoryId,
      startDate,
      endDate,
      month,
      year,
      search,
      page = 1,
      limit = 10,
    } = filters;

    const query = this.expenseRepository
      .createQueryBuilder('expense')
      .leftJoinAndSelect('expense.category', 'category')
      .where('expense.userId = :userId', { userId });

    // Filtrer par catégorie
    if (categoryId) {
      query.andWhere('expense.categoryId = :categoryId', { categoryId });
    }

    // Filtrer par plage de dates
    if (startDate && endDate) {
      query.andWhere('expense.date BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    }

    // Filtrer par mois/année
    if (month && year) {
      const startOfMonth = new Date(year, month - 1, 1);
      const endOfMonth = new Date(year, month, 0);
      query.andWhere('expense.date BETWEEN :startOfMonth AND :endOfMonth', {
        startOfMonth,
        endOfMonth,
      });
    } else if (year) {
      const startOfYear = new Date(year, 0, 1);
      const endOfYear = new Date(year, 11, 31);
      query.andWhere('expense.date BETWEEN :startOfYear AND :endOfYear', {
        startOfYear,
        endOfYear,
      });
    }

    // Recherche dans la description
    if (search) {
      query.andWhere('expense.description LIKE :search', {
        search: `%${search}%`,
      });
    }

    // Pagination
    const skip = (page - 1) * limit;
    query.skip(skip).take(limit);

    // Tri par date décroissante
    query.orderBy('expense.date', 'DESC');

    const [expenses, total] = await query.getManyAndCount();

    return {
      data: expenses,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Récupérer une dépense spécifique
   */
  async findOne(userId: number, expenseId: number): Promise<Expense> {
    const expense = await this.expenseRepository.findOne({
      where: { id: expenseId, userId },
      relations: ['category'],
    });

    if (!expense) {
      throw new NotFoundException('Dépense non trouvée');
    }

    return expense;
  }

  /**
   * Mettre à jour une dépense
   */
  async update(
    userId: number,
    expenseId: number,
    updateExpenseDto: UpdateExpenseDto,
  ): Promise<Expense> {
    const expense = await this.findOne(userId, expenseId);

    // Si la catégorie est modifiée, vérifier qu'elle existe
    if (updateExpenseDto.categoryId && updateExpenseDto.categoryId !== expense.categoryId) {
      await this.categoryService.findOne(userId, updateExpenseDto.categoryId);
    }

    // Convertir la date si fournie
    if (updateExpenseDto.date) {
      updateExpenseDto.date = new Date(updateExpenseDto.date) as any;
    }

    Object.assign(expense, updateExpenseDto);
    return this.expenseRepository.save(expense);
  }

  /**
   * Supprimer une dépense
   */
  async remove(userId: number, expenseId: number): Promise<void> {
    const expense = await this.findOne(userId, expenseId);
    await this.expenseRepository.remove(expense);
  }

  /**
   * Récupérer le total des dépenses pour un mois donné
   */
  async getTotalForMonth(userId: number, month: number, year: number): Promise<number> {
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0);

    const result = await this.expenseRepository
      .createQueryBuilder('expense')
      .select('SUM(expense.amount)', 'total')
      .where('expense.userId = :userId', { userId })
      .andWhere('expense.date BETWEEN :startOfMonth AND :endOfMonth', {
        startOfMonth,
        endOfMonth,
      })
      .getRawOne();

    return parseFloat(result.total) || 0;
  }

  /**
   * Récupérer le total des dépenses par catégorie pour un mois
   */
  async getTotalByCategory(userId: number, month: number, year: number) {
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0);

    const results = await this.expenseRepository
      .createQueryBuilder('expense')
      .leftJoin('expense.category', 'category')
      .select('category.id', 'categoryId')
      .addSelect('category.name', 'categoryName')
      .addSelect('category.color', 'categoryColor')
      .addSelect('SUM(expense.amount)', 'total')
      .addSelect('COUNT(expense.id)', 'count')
      .where('expense.userId = :userId', { userId })
      .andWhere('expense.date BETWEEN :startOfMonth AND :endOfMonth', {
        startOfMonth,
        endOfMonth,
      })
      .groupBy('category.id')
      .getRawMany();

    return results.map(r => ({
      categoryId: r.categoryId,
      categoryName: r.categoryName,
      categoryColor: r.categoryColor,
      total: parseFloat(r.total),
      count: parseInt(r.count),
    }));
  }

  /**
   * Récupérer les 5 plus grosses dépenses du mois
   */
  async getTopExpenses(userId: number, month: number, year: number, limit: number = 5) {
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0);

    return this.expenseRepository.find({
      where: {
        userId,
        date: Between(startOfMonth, endOfMonth),
      },
      relations: ['category'],
      order: { amount: 'DESC' },
      take: limit,
    });
  }

  /**
   * Récupérer le total des dépenses d'une catégorie pour un mois
   */
  async getTotalForCategoryAndMonth(
    userId: number,
    categoryId: number,
    month: number,
    year: number,
  ): Promise<number> {
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0);

    const result = await this.expenseRepository
      .createQueryBuilder('expense')
      .select('SUM(expense.amount)', 'total')
      .where('expense.userId = :userId', { userId })
      .andWhere('expense.categoryId = :categoryId', { categoryId })
      .andWhere('expense.date BETWEEN :startOfMonth AND :endOfMonth', {
        startOfMonth,
        endOfMonth,
      })
      .getRawOne();

    return parseFloat(result.total) || 0;
  }
}