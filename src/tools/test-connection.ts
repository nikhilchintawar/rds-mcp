/**
 * Tool: Test Database Connection
 */

import { z } from 'zod';
import { testConnection as testDbConnection } from '../utils/db-connector.js';
import { getDatabaseConfig } from '../utils/aws-client.js';
import type { ConnectionTestResult } from '../types.js';

export const testConnectionSchema = z.object({});

export type TestConnectionInput = z.infer<typeof testConnectionSchema>;

export async function testConnection(_input: TestConnectionInput): Promise<ConnectionTestResult> {
  const config = await getDatabaseConfig();
  return testDbConnection(config);
}
