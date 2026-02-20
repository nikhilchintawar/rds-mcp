/**
 * Tool: Get Database Schema
 */
import { z } from 'zod';
import type { SchemaInfo } from '../types.js';
export declare const getSchemaSchema: z.ZodObject<{
    schemaName: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    schemaName?: string | undefined;
}, {
    schemaName?: string | undefined;
}>;
export type GetSchemaInput = z.infer<typeof getSchemaSchema>;
export declare function getSchema(input: GetSchemaInput): Promise<SchemaInfo>;
//# sourceMappingURL=get-schema.d.ts.map