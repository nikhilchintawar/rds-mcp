#!/usr/bin/env node
/**
 * RDS MCP Server
 *
 * MCP Server for AWS RDS database operations:
 * - Query execution (read-only by default)
 * - Schema introspection
 * - Instance management
 * - Write operations (INSERT/UPDATE only, no DELETE)
 *
 * Supports PostgreSQL and MySQL databases.
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { listInstances, listInstancesSchema } from './tools/list-instances.js';
import { testConnection, testConnectionSchema } from './tools/test-connection.js';
import { executeQuery, executeQuerySchema } from './tools/execute-query.js';
import { executeWrite, executeWriteSchema } from './tools/execute-write.js';
import { getSchema, getSchemaSchema } from './tools/get-schema.js';
import { getTables, getTablesSchema } from './tools/get-tables.js';
import { getColumns, getColumnsSchema } from './tools/get-columns.js';
import { getSampleData, sampleDataSchema } from './tools/sample-data.js';
const server = new McpServer({
    name: 'rds-mcp',
    version: '1.0.0',
});
// Register rds_list_instances tool
server.tool('rds_list_instances', 'List RDS database instances in the AWS account. Use this to discover available databases, their endpoints, and status.', listInstancesSchema.shape, async (args) => {
    try {
        const result = await listInstances(listInstancesSchema.parse(args));
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                },
            ],
        };
    }
    catch (error) {
        return {
            content: [
                {
                    type: 'text',
                    text: `Error: ${error instanceof Error ? error.message : String(error)}`,
                },
            ],
            isError: true,
        };
    }
});
// Register rds_test_connection tool
server.tool('rds_test_connection', 'Test the database connection and return connection status, latency, and database version.', testConnectionSchema.shape, async (args) => {
    try {
        const result = await testConnection(testConnectionSchema.parse(args));
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                },
            ],
        };
    }
    catch (error) {
        return {
            content: [
                {
                    type: 'text',
                    text: `Error: ${error instanceof Error ? error.message : String(error)}`,
                },
            ],
            isError: true,
        };
    }
});
// Register rds_execute_query tool
server.tool('rds_execute_query', 'Execute a read-only SQL query (SELECT, SHOW, DESCRIBE, EXPLAIN). Returns columns, rows, and execution metadata.', executeQuerySchema.shape, async (args) => {
    try {
        const result = await executeQuery(executeQuerySchema.parse(args));
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                },
            ],
        };
    }
    catch (error) {
        return {
            content: [
                {
                    type: 'text',
                    text: `Error: ${error instanceof Error ? error.message : String(error)}`,
                },
            ],
            isError: true,
        };
    }
});
// Register rds_execute_write tool
server.tool('rds_execute_write', 'Execute a write SQL query (INSERT or UPDATE only). DELETE is not allowed. Fails gracefully on read replicas.', executeWriteSchema.shape, async (args) => {
    try {
        const result = await executeWrite(executeWriteSchema.parse(args));
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                },
            ],
        };
    }
    catch (error) {
        return {
            content: [
                {
                    type: 'text',
                    text: `Error: ${error instanceof Error ? error.message : String(error)}`,
                },
            ],
            isError: true,
        };
    }
});
// Register rds_get_schema tool
server.tool('rds_get_schema', 'Get the full database schema including all tables, views, and their columns with data types and constraints.', getSchemaSchema.shape, async (args) => {
    try {
        const result = await getSchema(getSchemaSchema.parse(args));
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                },
            ],
        };
    }
    catch (error) {
        return {
            content: [
                {
                    type: 'text',
                    text: `Error: ${error instanceof Error ? error.message : String(error)}`,
                },
            ],
            isError: true,
        };
    }
});
// Register rds_get_tables tool
server.tool('rds_get_tables', 'List all tables and views in the database. Can filter by schema name and object type.', getTablesSchema.shape, async (args) => {
    try {
        const result = await getTables(getTablesSchema.parse(args));
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                },
            ],
        };
    }
    catch (error) {
        return {
            content: [
                {
                    type: 'text',
                    text: `Error: ${error instanceof Error ? error.message : String(error)}`,
                },
            ],
            isError: true,
        };
    }
});
// Register rds_get_columns tool
server.tool('rds_get_columns', 'Get column details for a specific table including data types, nullable flags, and key constraints.', getColumnsSchema.shape, async (args) => {
    try {
        const result = await getColumns(getColumnsSchema.parse(args));
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                },
            ],
        };
    }
    catch (error) {
        return {
            content: [
                {
                    type: 'text',
                    text: `Error: ${error instanceof Error ? error.message : String(error)}`,
                },
            ],
            isError: true,
        };
    }
});
// Register rds_sample_data tool
server.tool('rds_sample_data', 'Get sample rows from a table to understand its data structure and content.', sampleDataSchema.shape, async (args) => {
    try {
        const result = await getSampleData(sampleDataSchema.parse(args));
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                },
            ],
        };
    }
    catch (error) {
        return {
            content: [
                {
                    type: 'text',
                    text: `Error: ${error instanceof Error ? error.message : String(error)}`,
                },
            ],
            isError: true,
        };
    }
});
// Start the server
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('RDS MCP server started');
}
main().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map