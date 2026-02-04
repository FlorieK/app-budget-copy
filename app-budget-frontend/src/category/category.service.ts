import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';

@Injectable()
export class CategoryService {
  // Catégories par défaut
  private readonly DEFAULT_CATEGORIES = [
    { name: 'Alimentation', color: '#10B981', description: 'Courses, restaurants, snacks' },
    { name: 'Transport', color: '#F59E0B', description: 'Carburant, transports en commun, taxi' },
    { name: 'Logement', color: '#EF4444', description: 'Loyer, charges, entretien' },
    { name: 'Santé', color: '#EC4899', description: 'Médicaments, consultations, assurance' },
    { name: 'Éducation', color: '#8B5CF6', description: 'Frais scolaires, fournitures, cours' },
    { name: 'Loisirs', color: '#06B6D4', description: 'Sorties, hobbies, voyages' },
    { name: 'Factures', color: '#6366F1', description: 'Eau, électricité, internet, téléphone' },
    { name: 'Autres', color: '#64748B', description: 'Dépenses diverses' },
  ];

  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  /**
   * Initialiser les catégories par défaut pour un utilisateur
   */
  async initializeDefaultCategories(userId: number): Promise<Category[]> {
    const categories: Category[] = [];

    for (const defaultCat of this.DEFAULT_CATEGORIES) {
      const category = this.categoryRepository.create({
        ...defaultCat,
        userId,
        isDefault: true,
      });
      const saved = await this.categoryRepository.save(category);
      categories.push(saved);
    }

    return categories;
  }

  /**
   * Créer une catégorie personnalisée
   */
  async create(userId: number, createCategoryDto: CreateCategoryDto): Promise<Category> {
    const { name, description, color } = createCategoryDto;

    // Vérifier si une catégorie avec ce nom existe déjà pour cet utilisateur
    const existingCategory = await this.categoryRepository.findOne({
      where: { userId, name },
    });

    if (existingCategory) {
      throw new ConflictException(
        `Une catégorie avec le nom "${name}" existe déjà`,
      );
    }

    const category = this.categoryRepository.create({
      name,
      description,
      color: color || '#3B82F6',
      userId,
      isDefault: false,
    });

    return this.categoryRepository.save(category);
  }

  /**
   * Récupérer toutes les catégories d'un utilisateur
   */
  async findAll(userId: number): Promise<Category[]> {
    return this.categoryRepository.find({
      where: { userId },
      order: { isDefault: 'DESC', name: 'ASC' },
    });
  }

  /**
   * Récupérer une catégorie par son ID
   */
  async findOne(userId: number, categoryId: number): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id: categoryId, userId },
    });

    if (!category) {
      throw new NotFoundException('Catégorie non trouvée');
    }

    return category;
  }

  /**
   * Mettre à jour une catégorie
   */
  async update(
    userId: number,
    categoryId: number,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<Category> {
    const category = await this.findOne(userId, categoryId);

    // Vérifier si le nouveau nom n'est pas déjà utilisé
    if (updateCategoryDto.name && updateCategoryDto.name !== category.name) {
      const existingCategory = await this.categoryRepository.findOne({
        where: { userId, name: updateCategoryDto.name },
      });

      if (existingCategory) {
        throw new ConflictException(
          `Une catégorie avec le nom "${updateCategoryDto.name}" existe déjà`,
        );
      }
    }

    Object.assign(category, updateCategoryDto);
    return this.categoryRepository.save(category);
  }

  /**
   * Supprimer une catégorie
   */
  async remove(userId: number, categoryId: number): Promise<void> {
    const category = await this.findOne(userId, categoryId);

    // Empêcher la suppression des catégories par défaut
    if (category.isDefault) {
      throw new BadRequestException(
        'Impossible de supprimer une catégorie par défaut',
      );
    }

    // Note: Si des dépenses utilisent cette catégorie, la suppression sera bloquée
    // par la contrainte RESTRICT au niveau de la base de données
    try {
      await this.categoryRepository.remove(category);
    } catch (error) {
      if (error.code === 'ER_ROW_IS_REFERENCED_2') {
        throw new BadRequestException(
          'Impossible de supprimer cette catégorie car elle contient des dépenses',
        );
      }
      throw error;
    }
  }

  /**
   * Vérifier si un utilisateur a déjà des catégories
   */
  async hasCategories(userId: number): Promise<boolean> {
    const count = await this.categoryRepository.count({ where: { userId } });
    return count > 0;
  }
}