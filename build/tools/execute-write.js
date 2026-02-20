/**
 * Tool: Execute Write Query (INSERT/UPDATE only, no DELETE)
 */
import { z } from 'zod';
import { DescribeDBInstancesCommand } from '@aws-sdk/client-rds';
import { executeQuery as execQuery, validateWriteQuery, ensureConnection } from '../utils/db-connector.js';
import { getConfig } from '../utils/config.js';
import { getRDSClient } from '../utils/aws-client.js';
export const executeWriteSchema = z.object({
    sql: z
        .string()
        .describe('The SQL query to execute. Only INSERT and UPDATE queries are allowed. DELETE is not permitted.'),
    timeout: z
        .number()
        .min(1000)
        .max(300000)
        .optional()
        .describe('Query timeout in milliseconds (default: 30000, max: 300000)'),
});
// Cache for read replica status
let readReplicaStatus = null;
/**
 * Detect if connected to a read replica
 */
async function detectReadReplica() {
    if (readReplicaStatus !== null) {
        return readReplicaStatus;
    }
    const config = getConfig();
    // If explicitly set in config, use that
    if (config.isReadReplica !== undefined) {
        readReplicaStatus = config.isReadReplica;
        return readReplicaStatus;
    }
    // Try to detect via RDS API if we have instance identifier
    if (config.rdsInstanceIdentifier) {
        try {
            const client = getRDSClient();
            const command = new DescribeDBInstancesCommand({
                DBInstanceIdentifier: config.rdsInstanceIdentifier,
            });
            const response = await client.send(command);
            const instance = response.DBInstances?.[0];
            if (instance?.ReadReplicaSourceDBInstanceIdentifier) {
                readReplicaStatus = true;
                return true;
            }
        }
        catch {
            // Couldn't detect via API, assume not a replica
        }
    }
    readReplicaStatus = false;
    return false;
}
export async function executeWrite(input) {
    const config = getConfig();
    // Check write mode
    if (config.writeMode === 'disabled') {
        throw new Error('Write operations are disabled. Set RDS_WRITE_MODE=enabled to allow INSERT/UPDATE operations.');
    }
    // Check if connected to read replica
    if (config.writeMode === 'auto') {
        const isReplica = await detectReadReplica();
        if (isReplica) {
            throw new Error('Write operations are not allowed on read replica instances. ' +
                'Connect to the primary instance to perform write operations.');
        }
    }
    // Validate query allows only INSERT/UPDATE (no DELETE, DROP, etc.)
    const validation = validateWriteQuery(input.sql);
    if (!validation.valid) {
        throw new Error(validation.error);
    }
    // Ensure database connection is initialized
    await ensureConnection();
    const options = {
        timeout: input.timeout,
        readOnly: false,
    };
    return execQuery(input.sql, options);
}
//# sourceMappingURL=execute-write.js.map