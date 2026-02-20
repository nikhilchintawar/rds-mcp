/**
 * Tool: Test Database Connection
 */
import { z } from 'zod';
import type { ConnectionTestResult } from '../types.js';
export declare const testConnectionSchema: z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>;
export type TestConnectionInput = z.infer<typeof testConnectionSchema>;
export declare function testConnection(_input: TestConnectionInput): Promise<ConnectionTestResult>;
//# sourceMappingURL=test-connection.d.ts.map