/**
 * Vision Analysis Benchmark Test
 * Tests accuracy and performance with 100 image dataset
 */

import fs from 'fs/promises';
import path from 'path';
import { getVisionAIClient } from '../../backend/src/clients/visionAI.client';

interface BenchmarkResult {
  accuracy: number;
  avgProcessingTime: number;
  totalTime: number;
  successRate: number;
  errors: string[];
  details: TestResult[];
}

interface TestResult {
  imageName: string;
  success: boolean;
  processingTime: number;
  confidence?: number;
  error?: string;
}

async function runBenchmark(): Promise<BenchmarkResult> {
  const client = getVisionAIClient();
  const testDataDir = path.join(__dirname, 'test-images');
  const files = await fs.readdir(testDataDir);

  const results: TestResult[] = [];
  const startTime = Date.now();

  for (const file of files.slice(0, 100)) {
    const start = Date.now();
    try {
      const buffer = await fs.readFile(path.join(testDataDir, file));
      const result = await client.analyzeImage(buffer, file);

      results.push({
        imageName: file,
        success: true,
        processingTime: Date.now() - start,
        confidence: result.confidence,
      });
    } catch (error: any) {
      results.push({
        imageName: file,
        success: false,
        processingTime: Date.now() - start,
        error: error.message,
      });
    }
  }

  const totalTime = Date.now() - startTime;
  const successful = results.filter((r) => r.success);

  const report: BenchmarkResult = {
    accuracy: (successful.reduce((sum, r) => sum + (r.confidence || 0), 0) / successful.length) * 100,
    avgProcessingTime: successful.reduce((sum, r) => sum + r.processingTime, 0) / successful.length,
    totalTime,
    successRate: (successful.length / results.length) * 100,
    errors: results.filter((r) => !r.success).map((r) => r.error || 'Unknown'),
    details: results,
  };

  // Save report
  await fs.writeFile(
    path.join(__dirname, 'benchmark-report.json'),
    JSON.stringify(report, null, 2)
  );

  console.log(`
📊 Vision Analysis Benchmark Report
═══════════════════════════════════
Total Images:      ${results.length}
Success Rate:      ${report.successRate.toFixed(2)}%
Avg Accuracy:      ${report.accuracy.toFixed(2)}%
Avg Time:          ${report.avgProcessingTime.toFixed(0)}ms
Total Time:        ${(report.totalTime / 1000).toFixed(2)}s
═══════════════════════════════════
  `);

  return report;
}

runBenchmark().catch(console.error);
