/**
 * Tool: List RDS Instances
 */
import { z } from 'zod';
import type { RDSInstance } from '../types.js';
export declare const listInstancesSchema: z.ZodObject<{
    identifier: z.ZodOptional<z.ZodString>;
    engine: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    engine?: string | undefined;
    identifier?: string | undefined;
}, {
    engine?: string | undefined;
    identifier?: string | undefined;
}>;
export type ListInstancesInput = z.infer<typeof listInstancesSchema>;
export declare function listInstances(input: ListInstancesInput): Promise<RDSInstance[]>;
//# sourceMappingURL=list-instances.d.ts.map