import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BudgetService } from './budget.service';
import { BudgetController, AlertController } from './budget.controller';
import { Budget } from './entities/budget.entity';
import { Alert } from './entities/alert.entity';
import { CategoryModule } from '../category/category.module';
import { SalaryModule } from '../salary/salary.module';
import { ExpenseModule } from '../expense/expense.module'; 

@Module({
  imports: [
    TypeOrmModule.forFeature([Budget, Alert]),
    CategoryModule,
    SalaryModule,
    forwardRef(() => ExpenseModule), 
  ],
  controllers: [BudgetController, AlertController],
  providers: [BudgetService],
  exports: [BudgetService],
})
export class BudgetModule {}