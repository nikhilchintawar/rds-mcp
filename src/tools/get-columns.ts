/**
 * Tool: Get Table Columns
 */

import { z } from 'zod';
import { getTableColumns as getDbTableColumns } from '../utils/db-connector.js';
import type { TableColumnInfo } from '../types.js';

export const getColumnsSchema = z.object({
  table: z
    .string()
    .describe('The name of the table to get columns for'),
  schemaName: z
    .string()
    .optional()
    .describe('The schema name (e.g., public for PostgreSQL). If not specified, searches all schemas.'),
});

export type GetColumnsInput = z.infer<typeof getColumnsSchema>;

export async function getColumns(input: GetColumnsInput): Promise<TableColumnInfo[]> {
  return getDbTableColumns(input.table, input.schemaName);
}
