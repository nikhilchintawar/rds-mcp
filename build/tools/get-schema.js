/**
 * Tool: Get Database Schema
 */
import { z } from 'zod';
import { getSchema as getDbSchema } from '../utils/db-connector.js';
export const getSchemaSchema = z.object({
    schemaName: z
        .string()
        .optional()
        .describe('Filter by specific schema name (e.g., public for PostgreSQL)'),
});
export async function getSchema(input) {
    const schema = await getDbSchema();
    // Filter by schema name if specified
    if (input.schemaName) {
        return {
            tables: schema.tables.filter((t) => t.schema === input.schemaName),
            columns: schema.columns.filter((c) => c.schema === input.schemaName),
        };
    }
    return schema;
}
//# sourceMappingURL=get-schema.js.map