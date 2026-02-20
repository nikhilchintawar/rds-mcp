/**
 * Tool: Get Sample Data from Table
 */

import { z } from 'zod';
import { getSampleData as getDbSampleData } from '../utils/db-connector.js';
import type { QueryResult } from '../types.js';

export const sampleDataSchema = z.object({
  table: z
    .string()
    .describe('The name of the table to get sample data from'),
  schemaName: z
    .string()
    .optional()
    .describe('The schema name (e.g., public for PostgreSQL)'),
  limit: z
    .number()
    .min(1)
    .max(100)
    .optional()
    .default(10)
    .describe('Number of sample rows to return (default: 10, max: 100)'),
});

export type SampleDataInput = z.infer<typeof sampleDataSchema>;

export async function getSampleData(input: SampleDataInput): Promise<QueryResult> {
  return getDbSampleData(input.table, input.limit, input.schemaName);
}
