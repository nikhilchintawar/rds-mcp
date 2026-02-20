/**
 * Tool: Execute SQL Query (Read-only)
 */

import { z } from 'zod';
import { executeQuery as execQuery, validateReadOnlyQuery } from '../utils/db-connector.js';
import type { QueryResult, QueryOptions } from '../types.js';

export const executeQuerySchema = z.object({
  sql: z
    .string()
    .describe('The SQL query to execute. Only SELECT, SHOW, DESCRIBE, and EXPLAIN queries are allowed.'),
  limit: z
    .number()
    .min(1)
    .max(10000)
    .optional()
    .describe('Maximum number of rows to return (default: 1000, max: 10000)'),
  timeout: z
    .number()
    .min(1000)
    .max(300000)
    .optional()
    .describe('Query timeout in milliseconds (default: 30000, max: 300000)'),
});

export type ExecuteQueryInput = z.infer<typeof executeQuerySchema>;

export async function executeQuery(input: ExecuteQueryInput): Promise<QueryResult> {
  // Validate query is read-only
  const validation = validateReadOnlyQuery(input.sql);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const options: QueryOptions = {
    limit: input.limit,
    timeout: input.timeout,
    readOnly: true,
  };

  return execQuery(input.sql, options);
}
