/**
 * Tool: Get Sample Data from Table
 */
import { z } from 'zod';
import type { QueryResult } from '../types.js';
export declare const sampleDataSchema: z.ZodObject<{
    table: z.ZodString;
    schemaName: z.ZodOptional<z.ZodString>;
    limit: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    table: string;
    limit: number;
    schemaName?: string | undefined;
}, {
    table: string;
    limit?: number | undefined;
    schemaName?: string | undefined;
}>;
export type SampleDataInput = z.infer<typeof sampleDataSchema>;
export declare function getSampleData(input: SampleDataInput): Promise<QueryResult>;
//# sourceMappingURL=sample-data.d.ts.map