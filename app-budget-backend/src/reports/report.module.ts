import { Module } from '@nestjs/common';
import { ReportService } from './report.service';
import { ReportController } from './report.controller';
import { DashboardModule } from '../dashboard/dashboard.module';
import { AnalyticsModule } from '../analytics/analytics.module';

@Module({
  imports: [DashboardModule, AnalyticsModule], 
  controllers: [ReportController],
  providers: [ReportService],
  exports: [ReportService],
})
export class ReportModule {}