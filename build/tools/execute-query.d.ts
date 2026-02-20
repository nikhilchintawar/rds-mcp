/**
 * Tool: Execute SQL Query (Read-only)
 */
import { z } from 'zod';
import type { QueryResult } from '../types.js';
export declare const executeQuerySchema: z.ZodObject<{
    sql: z.ZodString;
    limit: z.ZodOptional<z.ZodNumber>;
    timeout: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    sql: string;
    limit?: number | undefined;
    timeout?: number | undefined;
}, {
    sql: string;
    limit?: number | undefined;
    timeout?: number | undefined;
}>;
export type ExecuteQueryInput = z.infer<typeof executeQuerySchema>;
export declare function executeQuery(input: ExecuteQueryInput): Promise<QueryResult>;
//# sourceMappingURL=execute-query.d.ts.map