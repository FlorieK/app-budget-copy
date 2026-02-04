import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Salary } from './entities/salary.entity';
import { CreateSalaryDto, UpdateSalaryDto } from './dto/salary.dto';

@Injectable()
export class SalaryService {
  constructor(
    @InjectRepository(Salary)
    private salaryRepository: Repository<Salary>,
  ) {}

  /**
   * Créer un nouveau salaire mensuel
   */
  async create(userId: number, createSalaryDto: CreateSalaryDto): Promise<Salary> {
    const { amount, month, year } = createSalaryDto;

    // Vérifier qu'un salaire n'existe pas déjà pour ce mois/année
    const existingSalary = await this.salaryRepository.findOne({
      where: { userId, month, year },
    });

    if (existingSalary) {
      throw new ConflictException(
        `Un salaire existe déjà pour ${month}/${year}`,
      );
    }

    // Créer le salaire
    const salary = this.salaryRepository.create({
      amount,
      month,
      year,
      userId,
    });

    return this.salaryRepository.save(salary);
  }

  /**
   * Récupérer le salaire du mois actuel
   */
  async getCurrentMonthSalary(userId: number): Promise<Salary | null> {
    const now = new Date();
    const currentMonth = now.getMonth() + 1; // getMonth() retourne 0-11
    const currentYear = now.getFullYear();

    const salary = await this.salaryRepository.findOne({
      where: { userId, month: currentMonth, year: currentYear },
    });

    return salary;
  }

  /**
   * Récupérer l'historique de tous les salaires
   */
  async getHistory(userId: number): Promise<Salary[]> {
    const salaries = await this.salaryRepository.find({
      where: { userId },
      order: { year: 'DESC', month: 'DESC' },
    });

    return salaries;
  }

  /**
   * Récupérer un salaire spécifique par son ID
   */
  async findOne(userId: number, salaryId: number): Promise<Salary> {
    const salary = await this.salaryRepository.findOne({
      where: { id: salaryId, userId },
    });

    if (!salary) {
      throw new NotFoundException('Salaire non trouvé');
    }

    return salary;
  }

  /**
   * Mettre à jour un salaire existant
   */
  async update(
    userId: number,
    salaryId: number,
    updateSalaryDto: UpdateSalaryDto,
  ): Promise<Salary> {
    const salary = await this.findOne(userId, salaryId);

    // Si le mois/année est modifié, vérifier qu'il n'y a pas de conflit
    if (
      (updateSalaryDto.month || updateSalaryDto.year) &&
      (updateSalaryDto.month !== salary.month ||
        updateSalaryDto.year !== salary.year)
    ) {
      const newMonth = updateSalaryDto.month ?? salary.month;
      const newYear = updateSalaryDto.year ?? salary.year;

      const existingSalary = await this.salaryRepository.findOne({
        where: { userId, month: newMonth, year: newYear },
      });

      if (existingSalary && existingSalary.id !== salaryId) {
        throw new ConflictException(
          `Un salaire existe déjà pour ${newMonth}/${newYear}`,
        );
      }
    }

    // Mettre à jour les champs
    Object.assign(salary, updateSalaryDto);

    return this.salaryRepository.save(salary);
  }

  /**
   * Supprimer un salaire
   */
  async remove(userId: number, salaryId: number): Promise<void> {
    const salary = await this.findOne(userId, salaryId);
    await this.salaryRepository.remove(salary);
  }

  /**
   * Récupérer les salaires d'une année spécifique
   */
  async getByYear(userId: number, year: number): Promise<Salary[]> {
    return this.salaryRepository.find({
      where: { userId, year },
      order: { month: 'ASC' },
    });
  }

  /**
 * Récupérer le salaire d'un mois spécifique
 */
  async findByMonth(userId: number, month: number, year: number): Promise<Salary | null> {
  const salary = await this.salaryRepository.findOne({
    where: { userId, month, year },
  });

  return salary;
  }
}