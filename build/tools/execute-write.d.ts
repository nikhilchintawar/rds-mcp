/**
 * Tool: Execute Write Query (INSERT/UPDATE only, no DELETE)
 */
import { z } from 'zod';
import type { QueryResult } from '../types.js';
export declare const executeWriteSchema: z.ZodObject<{
    sql: z.ZodString;
    timeout: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    sql: string;
    timeout?: number | undefined;
}, {
    sql: string;
    timeout?: number | undefined;
}>;
export type ExecuteWriteInput = z.infer<typeof executeWriteSchema>;
export declare function executeWrite(input: ExecuteWriteInput): Promise<QueryResult>;
//# sourceMappingURL=execute-write.d.ts.map