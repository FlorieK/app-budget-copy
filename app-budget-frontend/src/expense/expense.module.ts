import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExpenseService } from './expense.service';
import { ExpenseController } from './expense.controller';
import { Expense } from './entities/expense.entity';
import { CategoryModule } from '../category/category.module';
import { BudgetModule } from '../budget/budget.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Expense]),
    CategoryModule,
    forwardRef(() => BudgetModule), // ✅ forwardRef pour éviter dépendance circulaire
  ],
  controllers: [ExpenseController],
  providers: [ExpenseService],
  exports: [ExpenseService], 
})
export class ExpenseModule {}