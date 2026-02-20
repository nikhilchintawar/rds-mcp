/**
 * Tool: Test Database Connection
 */
import { z } from 'zod';
import { testConnection as testDbConnection } from '../utils/db-connector.js';
import { getDatabaseConfig } from '../utils/aws-client.js';
export const testConnectionSchema = z.object({});
export async function testConnection(_input) {
    const config = await getDatabaseConfig();
    return testDbConnection(config);
}
//# sourceMappingURL=test-connection.js.map