import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import archiver from 'archiver';
import { Readable } from 'stream';

const prisma = new PrismaClient();

// ============================================
// EXPORT SERVICE
// ============================================

export class ExportService {
  /**
   * Export user data to JSON
   */
  async exportUserData(userId: string) {
    const [user, images, videos, templates, history, transactions] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true,
          credits: true,
          createdAt: true,
        },
      }),
      prisma.image.findMany({ where: { userId } }),
      prisma.video.findMany({ where: { userId } }),
      prisma.template.findMany({ where: { userId } }),
      prisma.promptHistory.findMany({ where: { userId } }),
      prisma.transaction.findMany({ where: { userId } }),
    ]);

    return {
      user,
      images,
      videos,
      templates,
      history,
      transactions,
      exportedAt: new Date().toISOString(),
    };
  }

  /**
   * Export images to CSV
   */
  async exportImagesToCSV(userId: string): Promise<string> {
    const images = await prisma.image.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    const headers = ['ID', 'Prompt', 'Model', 'Width', 'Height', 'AspectRatio', 'URL', 'CreatedAt'];
    const rows = images.map((img) => [
      img.id,
      `"${img.prompt.replace(/"/g, '""')}"`,
      img.model,
      img.width,
      img.height,
      img.aspectRatio,
      img.url,
      img.createdAt.toISOString(),
    ]);

    return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  }

  /**
   * Export job history to CSV
   */
  async exportJobHistory(userId: string): Promise<string> {
    const jobs = await prisma.job.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    const headers = ['ID', 'Type', 'Status', 'Prompt', 'CreatedAt', 'CompletedAt'];
    const rows = jobs.map((job) => [
      job.id,
      job.type,
      job.status,
      `"${(job.prompt || '').replace(/"/g, '""')}"`,
      job.createdAt.toISOString(),
      job.completedAt?.toISOString() || '',
    ]);

    return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  }

  /**
   * Export transactions to CSV
   */
  async exportTransactions(userId: string): Promise<string> {
    const transactions = await prisma.transaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    const headers = ['ID', 'Type', 'Amount', 'Reason', 'BalanceAfter', 'CreatedAt'];
    const rows = transactions.map((tx) => [
      tx.id,
      tx.type,
      tx.amount,
      `"${tx.reason.replace(/"/g, '""')}"`,
      tx.balanceAfter,
      tx.createdAt.toISOString(),
    ]);

    return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  }

  /**
   * Create ZIP archive of user data
   */
  async createZipArchive(userId: string): Promise<Readable> {
    const archive = archiver('zip', { zlib: { level: 9 } });

    // Add JSON export
    const jsonData = await this.exportUserData(userId);
    archive.append(JSON.stringify(jsonData, null, 2), { name: 'user-data.json' });

    // Add CSV exports
    const [imagesCSV, jobsCSV, transactionsCSV] = await Promise.all([
      this.exportImagesToCSV(userId),
      this.exportJobHistory(userId),
      this.exportTransactions(userId),
    ]);

    archive.append(imagesCSV, { name: 'images.csv' });
    archive.append(jobsCSV, { name: 'jobs.csv' });
    archive.append(transactionsCSV, { name: 'transactions.csv' });

    archive.finalize();

    logger.info('Created ZIP archive for user', { userId });

    return archive;
  }
}

export const exportService = new ExportService();
