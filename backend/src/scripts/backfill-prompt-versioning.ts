import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

async function backfillPromptVersioning() {
  logger.info('Starting backfill for prompt history versioning...');

  try {
    // Find all records where promptGroupId is empty string (for migration compatibility)
    const recordsToUpdate = await prisma.promptHistory.findMany({
      where: {
        promptGroupId: '',
      },
    });

    if (recordsToUpdate.length === 0) {
      logger.info('No records to update. All prompt history records seem to have versioning info.');
      return;
    }

    logger.info(`Found ${recordsToUpdate.length} records to backfill.`);

    // Use a transaction to update all records
    const updatePromises = recordsToUpdate.map(record => {
      return prisma.promptHistory.update({
        where: { id: record.id },
        data: {
          promptGroupId: uuidv4(), // Assign a new unique group ID
          version: 1,              // Set as version 1
          isMajor: true,           // Mark initial version as major
          name: 'Initial Version', // Give it a default name
        },
      });
    });

    await prisma.$transaction(updatePromises);

    logger.info(`Successfully backfilled ${recordsToUpdate.length} prompt history records.`);

  } catch (error) {
    logger.error('Failed to backfill prompt history versioning:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

backfillPromptVersioning();
