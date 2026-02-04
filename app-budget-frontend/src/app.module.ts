import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { SalaryModule } from './salary/salary.module';
import { CategoryModule } from './category/category.module';
import { ExpenseModule } from './expense/expense.module';
import { BudgetModule } from './budget/budget.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { ReportModule } from './reports/report.module';

// Entities Phase 1
import { User } from './user/entities/user.entity';
import { Salary } from './salary/entities/salary.entity';

// Entities Phase 2
import { Category } from './category/entities/category.entity';
import { Expense } from './expense/entities/expense.entity';
import { Budget } from './budget/entities/budget.entity';
import { Alert } from './budget/entities/alert.entity';

@Module({
  imports: [
    // Configuration globale avec .env
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // ✅ Configuration SQLite (SIMPLE - pas besoin de serveur MySQL !)
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: './data/expense-tracker.db', // Fichier SQLite
      entities: [
        // Phase 1
        User,
        Salary,
        // Phase 2
        Category,
        Expense,
        Budget,
        Alert,
      ],
      synchronize: true, // ⚠️ Mettre à false en production et utiliser migrations
      logging: false, // Mettre à true pour voir les requêtes SQL
    }),

    // Modules Phase 1
    AuthModule,
    UserModule,
    SalaryModule,

    // Modules Phase 2
    CategoryModule,
    ExpenseModule,
    BudgetModule,
    DashboardModule,

    // Modules Phase 3
    AnalyticsModule,
    ReportModule,
  ],
})
export class AppModule {}