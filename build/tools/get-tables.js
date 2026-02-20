/**
 * Tool: List Tables
 */
import { z } from 'zod';
import { getTables as getDbTables } from '../utils/db-connector.js';
export const getTablesSchema = z.object({
    schemaName: z
        .string()
        .optional()
        .describe('Filter by specific schema name (e.g., public for PostgreSQL)'),
    type: z
        .enum(['table', 'view', 'all'])
        .optional()
        .default('all')
        .describe('Filter by object type: table, view, or all'),
});
export async function getTables(input) {
    let tables = await getDbTables();
    // Filter by schema
    if (input.schemaName) {
        tables = tables.filter((t) => t.schema === input.schemaName);
    }
    // Filter by type
    if (input.type && input.type !== 'all') {
        tables = tables.filter((t) => t.type === input.type);
    }
    return tables;
}
//# sourceMappingURL=get-tables.js.map