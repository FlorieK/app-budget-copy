import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { Expense } from '../expense/entities/expense.entity';
import { Category } from '../category/entities/category.entity';
import { Budget } from '../budget/entities/budget.entity';
import { Alert } from '../budget/entities/alert.entity';
import { Salary } from '../salary/entities/salary.entity';
import { ExpenseModule } from '../expense/expense.module';
import { CategoryModule } from '../category/category.module';
import { BudgetModule } from '../budget/budget.module';
import { SalaryModule } from '../salary/salary.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Expense, Category, Budget, Alert, Salary]),
    forwardRef(() => ExpenseModule),
    forwardRef(() => CategoryModule),
    forwardRef(() => BudgetModule),
    SalaryModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService], // ✅ AJOUTER CETTE LIGNE
})
export class DashboardModule {}