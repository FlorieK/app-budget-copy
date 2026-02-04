import { Injectable } from '@nestjs/common';
import { DashboardService } from '../dashboard/dashboard.service';
import { AnalyticsService } from '../analytics/analytics.service';
import * as PDFDocument from 'pdfkit';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ReportService {
  constructor(
    private dashboardService: DashboardService,
    private analyticsService: AnalyticsService,
  ) {}

  /**
   * Générer un rapport mensuel PDF
   */
  async generateMonthlyReport(
    userId: number,
    month: number,
    year: number,
    userInfo: { name: string; email: string },
  ): Promise<string> {
    // Récupérer toutes les données nécessaires
    const dashboard = await this.dashboardService.getMonthDashboard(
      userId,
      month,
      year,
    );
    const insights = await this.analyticsService.getCategoryInsights(
      userId,
      month,
      year,
    );
    const patterns = await this.analyticsService.analyzeSpendingPatterns(
      userId,
      month,
      year,
    );

    // Créer le PDF
    const filename = `rapport-${year}-${month.toString().padStart(2, '0')}-${Date.now()}.pdf`;
    const filepath = path.join('/tmp', filename);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
      });

      const stream = fs.createWriteStream(filepath);
      doc.pipe(stream);

      // En-tête
      this.addHeader(doc, userInfo, month, year);

      // Résumé exécutif
      this.addExecutiveSummary(doc, dashboard);

      // Nouvelle page - Détails par catégorie
      doc.addPage();
      this.addCategoryBreakdown(doc, insights);

      // Nouvelle page - Analyses et tendances
      doc.addPage();
      this.addPatternsAnalysis(doc, patterns);

      // Pied de page sur toutes les pages
      this.addFooter(doc);

      doc.end();

      stream.on('finish', () => resolve(filepath));
      stream.on('error', reject);
    });
  }

  /**
   * Générer un rapport comparatif PDF
   */
  async generateComparativeReport(
    userId: number,
    startMonth: number,
    startYear: number,
    endMonth: number,
    endYear: number,
    userInfo: { name: string; email: string },
  ): Promise<string> {
    const trends = await this.analyticsService.analyzeTrends(
      userId,
      startMonth,
      startYear,
      endMonth,
      endYear,
    );

    const filename = `rapport-comparatif-${startYear}${startMonth}-${endYear}${endMonth}-${Date.now()}.pdf`;
    const filepath = path.join('/tmp', filename);

    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ 
            size: 'A4',
            margins: {
                top: 50,
                bottom: 50,
                left: 50,
                right: 50
            }
        });
      const stream = fs.createWriteStream(filepath);
      doc.pipe(stream);

      // En-tête
      doc
        .fontSize(24)
        .fillColor('#2E75B5')
        .text('Rapport Comparatif', { align: 'center' });
      doc
        .fontSize(12)
        .fillColor('#000000')
        .text(`${userInfo.name} - ${userInfo.email}`, { align: 'center' });
      doc.moveDown(2);

      // Période
      doc
        .fontSize(14)
        .text(
          `Période : ${this.getMonthLabel(startMonth)} ${startYear} - ${this.getMonthLabel(endMonth)} ${endYear}`,
        );
      doc.moveDown();

      // Données mensuelles
      doc.fontSize(16).fillColor('#2E75B5').text('Évolution Mensuelle');
      doc.moveDown();

      trends.monthlyData.forEach((data) => {
        doc
          .fontSize(12)
          .fillColor('#000000')
          .text(
            `${data.monthLabel}: ${this.formatCurrency(data.total)}`,
            { indent: 20 },
          );
      });

      doc.moveDown();

      // Tendance globale
      doc.fontSize(16).fillColor('#2E75B5').text('Tendance Globale');
      doc.moveDown();

      const trendColor =
        trends.globalTrend.trend === 'increasing'
          ? '#EF4444'
          : trends.globalTrend.trend === 'decreasing'
          ? '#10B981'
          : '#6B7280';

      doc
        .fontSize(12)
        .fillColor(trendColor)
        .text(`Tendance: ${this.getTrendLabel(trends.globalTrend.trend)}`);
      doc
        .fillColor('#000000')
        .text(
          `Variation: ${trends.globalTrend.percentage.toFixed(2)}%`,
        );

      doc.moveDown();

      // Prédiction
      doc.fontSize(16).fillColor('#2E75B5').text('Prédiction');
      doc.moveDown();

      doc
        .fontSize(12)
        .fillColor('#000000')
        .text(
          `Mois suivant (${this.getMonthLabel(trends.prediction.nextMonth.month)} ${trends.prediction.nextMonth.year}):`,
        );
      doc.text(
        `Estimation: ${this.formatCurrency(trends.prediction.estimatedTotal)}`,
        { indent: 20 },
      );
      doc.text(`Confiance: ${this.getConfidenceLabel(trends.prediction.confidence)}`, {
        indent: 20,
      });

      doc.end();

      stream.on('finish', () => resolve(filepath));
      stream.on('error', reject);
    });
  }

  // ===== Méthodes privées pour la génération PDF =====

  private addHeader(
    doc: PDFKit.PDFDocument,
    userInfo: { name: string; email: string },
    month: number,
    year: number,
  ) {
    doc
      .fontSize(28)
      .fillColor('#2E75B5')
      .text('Rapport Mensuel de Dépenses', { align: 'center' });

    doc.moveDown(0.5);

    doc
      .fontSize(14)
      .fillColor('#666666')
      .text(`${this.getMonthLabel(month)} ${year}`, { align: 'center' });

    doc.moveDown(0.5);

    doc
      .fontSize(10)
      .fillColor('#999999')
      .text(`${userInfo.name} - ${userInfo.email}`, { align: 'center' });

    doc
      .fontSize(8)
      .text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, {
        align: 'center',
      });

    doc.moveDown(1.5);

    // Ligne de séparation
    doc
      .strokeColor('#CCCCCC')
      .lineWidth(1)
      .moveTo(50, doc.y)
      .lineTo(545, doc.y)
      .stroke();

    doc.moveDown(1);
  }

  private addExecutiveSummary(doc: PDFKit.PDFDocument, dashboard: any) {
    doc.fontSize(18).fillColor('#2E75B5').text('Résumé Exécutif');
    doc.moveDown();

    // Bloc salaire
    doc
      .fontSize(12)
      .fillColor('#000000')
      .text(`Salaire mensuel: ${this.formatCurrency(dashboard.salary || 0)}`);

    doc.moveDown(0.3);

    // Bloc dépenses
    doc.text(`Total dépenses: ${this.formatCurrency(dashboard.totalExpenses)}`);

    doc.moveDown(0.3);

    // Bloc budget restant
    const budgetColor =
      dashboard.budgetPercentage >= 100
        ? '#DC2626'
        : dashboard.budgetPercentage >= 80
        ? '#F59E0B'
        : '#10B981';

    doc
      .fillColor(budgetColor)
      .text(`Budget restant: ${this.formatCurrency(dashboard.budgetRemaining)}`);

    doc.moveDown(0.3);

    doc
      .fillColor('#000000')
      .text(
        `Taux d'utilisation: ${dashboard.budgetPercentage.toFixed(2)}%`,
      );

    doc.moveDown(1);

    // Alertes actives
    if (dashboard.alerts && dashboard.alerts.length > 0) {
      doc.fontSize(14).fillColor('#EF4444').text('⚠️ Alertes Actives');
      doc.moveDown(0.5);

      dashboard.alerts.forEach((alert) => {
        doc
          .fontSize(10)
          .fillColor('#000000')
          .text(`• ${alert.message}`, { indent: 20 });
      });

      doc.moveDown();
    }

    // Top 5 dépenses
    if (dashboard.topExpenses && dashboard.topExpenses.length > 0) {
      doc.fontSize(14).fillColor('#2E75B5').text('Top 5 des Dépenses');
      doc.moveDown(0.5);

      dashboard.topExpenses.forEach((expense, index) => {
        doc
          .fontSize(10)
          .fillColor('#000000')
          .text(
            `${index + 1}. ${expense.description} - ${this.formatCurrency(expense.amount)} (${expense.category.name})`,
            { indent: 20 },
          );
      });
    }
  }

  private addCategoryBreakdown(doc: PDFKit.PDFDocument, insights: any[]) {
    doc.fontSize(18).fillColor('#2E75B5').text('Détails par Catégorie');
    doc.moveDown();

    insights.forEach((insight) => {
      // Nom de la catégorie avec couleur
      doc
        .fontSize(14)
        .fillColor(insight.categoryColor || '#000000')
        .text(`■ ${insight.categoryName}`);

      doc.moveDown(0.3);

      // Détails
      doc
        .fontSize(10)
        .fillColor('#000000')
        .text(`  Total dépensé: ${this.formatCurrency(insight.totalSpent)}`, {
          indent: 20,
        });
      doc.text(
        `  Nombre de transactions: ${insight.transactionCount}`,
        { indent: 20 },
      );
      doc.text(
        `  Moyenne par transaction: ${this.formatCurrency(insight.averagePerExpense)}`,
        { indent: 20 },
      );
      doc.text(
        `  Pourcentage du total: ${insight.percentageOfTotal.toFixed(2)}%`,
        { indent: 20 },
      );

      // Tendance
      const trendIcon =
        insight.trend.trend === 'increasing'
          ? '📈'
          : insight.trend.trend === 'decreasing'
          ? '📉'
          : '➡️';

      doc.text(
        `  Tendance: ${trendIcon} ${this.getTrendLabel(insight.trend.trend)} (${insight.trend.percentage.toFixed(2)}%)`,
        { indent: 20 },
      );

      doc.moveDown();
    });
  }

  private addPatternsAnalysis(doc: PDFKit.PDFDocument, patterns: any) {
    doc.fontSize(18).fillColor('#2E75B5').text('Analyses et Tendances');
    doc.moveDown();

    // Dépenses par jour de la semaine
    doc.fontSize(14).text('Dépenses par Jour de la Semaine');
    doc.moveDown(0.5);

    const topDay = patterns.byDayOfWeek.reduce((prev, current) =>
      prev.total > current.total ? prev : current,
    );

    doc
      .fontSize(10)
      .fillColor('#000000')
      .text(
        `Jour le plus dépensier: ${topDay.day} (${this.formatCurrency(topDay.total)})`,
        { indent: 20 },
      );

    doc.moveDown();

    // Dépenses récurrentes
    if (patterns.recurringExpenses && patterns.recurringExpenses.length > 0) {
      doc.fontSize(14).fillColor('#2E75B5').text('Dépenses Récurrentes Détectées');
      doc.moveDown(0.5);

      patterns.recurringExpenses.forEach((recurring) => {
        doc
          .fontSize(10)
          .fillColor('#000000')
          .text(
            `• ${recurring.description} - ${this.formatCurrency(recurring.averageAmount)} (${recurring.frequency}x)`,
            { indent: 20 },
          );
      });

      doc.moveDown();
    }

    // Dépenses inhabituelles
    if (patterns.unusualExpenses && patterns.unusualExpenses.length > 0) {
      doc.fontSize(14).fillColor('#F59E0B').text('⚠️ Dépenses Inhabituelles');
      doc.moveDown(0.5);

      patterns.unusualExpenses.forEach((unusual) => {
        doc
          .fontSize(10)
          .fillColor('#000000')
          .text(
            `• ${unusual.description} - ${this.formatCurrency(unusual.amount)} (${unusual.deviationFromAverage > 0 ? '+' : ''}${unusual.deviationFromAverage.toFixed(0)}% de la moyenne)`,
            { indent: 20 },
          );
      });
    }
  }

  private addFooter(doc: PDFKit.PDFDocument) {
    const pageCount = doc.bufferedPageRange().count;

    for (let i = 0; i < pageCount; i++) {
      doc.switchToPage(i);

      doc
        .fontSize(8)
        .fillColor('#999999')
        .text(
          `Page ${i + 1} sur ${pageCount}`,
          50,
          doc.page.height - 50,
          { align: 'center' },
        );

      doc.text(
        'Système de Suivi de Dépenses Familiale',
        50,
        doc.page.height - 35,
        { align: 'center' },
      );
    }
  }

  // Utilitaires de formatage
  private formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF', // Franc CFA (vous pouvez changer selon votre devise)
      minimumFractionDigits: 0,
    }).format(amount);
  }

  private getMonthLabel(month: number): string {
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
    return months[month - 1];
  }

  private getTrendLabel(trend: string): string {
    const labels = {
      increasing: 'En hausse',
      decreasing: 'En baisse',
      stable: 'Stable',
    };
    return labels[trend] || trend;
  }

  private getConfidenceLabel(confidence: string): string {
    const labels = {
      high: 'Élevée',
      medium: 'Moyenne',
      low: 'Faible',
    };
    return labels[confidence] || confidence;
  }
}