import {
  Controller,
  Get,
  Query,
  ParseIntPipe,
  UseGuards,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { ReportService } from './report.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';
import * as fs from 'fs';

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  /**
   * GET /api/reports/monthly-pdf
   * Générer et télécharger un rapport mensuel PDF
   */
  @Get('monthly-pdf')
  async generateMonthlyPDF(
    @CurrentUser() user: User,
    @Query('month', ParseIntPipe) month: number,
    @Query('year', ParseIntPipe) year: number,
    @Res() res: Response,
  ) {
    const filepath = await this.reportService.generateMonthlyReport(
      user.id,
      month,
      year,
      { name: user.name, email: user.email },
    );

    // Envoyer le fichier en téléchargement
    res.download(filepath, `rapport-${year}-${month}.pdf`, (err) => {
      if (err) {
        console.error('Error sending file:', err);
      }

      // Supprimer le fichier temporaire après l'envoi
      fs.unlink(filepath, (unlinkErr) => {
        if (unlinkErr) {
          console.error('Error deleting temp file:', unlinkErr);
        }
      });
    });
  }

  /**
   * GET /api/reports/comparative-pdf
   * Générer et télécharger un rapport comparatif PDF
   */
  @Get('comparative-pdf')
  async generateComparativePDF(
    @CurrentUser() user: User,
    @Query('startMonth', ParseIntPipe) startMonth: number,
    @Query('startYear', ParseIntPipe) startYear: number,
    @Query('endMonth', ParseIntPipe) endMonth: number,
    @Query('endYear', ParseIntPipe) endYear: number,
    @Res() res: Response,
  ) {
    const filepath = await this.reportService.generateComparativeReport(
      user.id,
      startMonth,
      startYear,
      endMonth,
      endYear,
      { name: user.name, email: user.email },
    );

    res.download(
      filepath,
      `rapport-comparatif-${startYear}${startMonth}-${endYear}${endMonth}.pdf`,
      (err) => {
        if (err) {
          console.error('Error sending file:', err);
        }

        fs.unlink(filepath, (unlinkErr) => {
          if (unlinkErr) {
            console.error('Error deleting temp file:', unlinkErr);
          }
        });
      },
    );
  }
}