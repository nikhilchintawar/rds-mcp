/**
 * Tool: Get Table Columns
 */
import { z } from 'zod';
import type { TableColumnInfo } from '../types.js';
export declare const getColumnsSchema: z.ZodObject<{
    table: z.ZodString;
    schemaName: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    table: string;
    schemaName?: string | undefined;
}, {
    table: string;
    schemaName?: string | undefined;
}>;
export type GetColumnsInput = z.infer<typeof getColumnsSchema>;
export declare function getColumns(input: GetColumnsInput): Promise<TableColumnInfo[]>;
//# sourceMappingURL=get-columns.d.ts.map