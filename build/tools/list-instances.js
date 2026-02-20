/**
 * Tool: List RDS Instances
 */
import { z } from 'zod';
import { DescribeDBInstancesCommand } from '@aws-sdk/client-rds';
import { getRDSClient } from '../utils/aws-client.js';
export const listInstancesSchema = z.object({
    identifier: z
        .string()
        .optional()
        .describe('Filter by specific RDS instance identifier'),
    engine: z
        .string()
        .optional()
        .describe('Filter by database engine (e.g., postgres, mysql)'),
});
export async function listInstances(input) {
    const client = getRDSClient();
    const command = new DescribeDBInstancesCommand({
        DBInstanceIdentifier: input.identifier,
    });
    const response = await client.send(command);
    let instances = (response.DBInstances || []).map((instance) => ({
        identifier: instance.DBInstanceIdentifier || '',
        engine: instance.Engine || '',
        engineVersion: instance.EngineVersion || '',
        status: instance.DBInstanceStatus || '',
        endpoint: instance.Endpoint
            ? {
                address: instance.Endpoint.Address || '',
                port: instance.Endpoint.Port || 0,
            }
            : undefined,
        isReadReplica: !!instance.ReadReplicaSourceDBInstanceIdentifier,
        readReplicaSourceIdentifier: instance.ReadReplicaSourceDBInstanceIdentifier,
        readReplicaIdentifiers: instance.ReadReplicaDBInstanceIdentifiers || [],
        instanceClass: instance.DBInstanceClass || '',
        allocatedStorage: instance.AllocatedStorage || 0,
        availabilityZone: instance.AvailabilityZone,
        multiAZ: instance.MultiAZ || false,
        publiclyAccessible: instance.PubliclyAccessible || false,
    }));
    // Filter by engine if specified
    if (input.engine) {
        const engineLower = input.engine.toLowerCase();
        instances = instances.filter((i) => i.engine.toLowerCase().includes(engineLower));
    }
    return instances;
}
//# sourceMappingURL=list-instances.js.map