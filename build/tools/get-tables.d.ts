/**
 * Tool: List Tables
 */
import { z } from 'zod';
import type { TableInfo } from '../types.js';
export declare const getTablesSchema: z.ZodObject<{
    schemaName: z.ZodOptional<z.ZodString>;
    type: z.ZodDefault<z.ZodOptional<z.ZodEnum<["table", "view", "all"]>>>;
}, "strip", z.ZodTypeAny, {
    type: "table" | "view" | "all";
    schemaName?: string | undefined;
}, {
    type?: "table" | "view" | "all" | undefined;
    schemaName?: string | undefined;
}>;
export type GetTablesInput = z.infer<typeof getTablesSchema>;
export declare function getTables(input: GetTablesInput): Promise<TableInfo[]>;
//# sourceMappingURL=get-tables.d.ts.map