/**
 * Database Connector for PostgreSQL and MySQL
 */
import type { DatabaseConnectionConfig, QueryResult, ConnectionTestResult, QueryOptions, SchemaInfo, TableInfo, TableColumnInfo } from '../types.js';
/**
 * Initialize database connection pool
 */
export declare function initializeConnection(config: DatabaseConnectionConfig): Promise<void>;
/**
 * Ensure database connection is initialized (lazy initialization)
 */
export declare function ensureConnection(): Promise<void>;
/**
 * Test database connection
 */
export declare function testConnection(config: DatabaseConnectionConfig): Promise<ConnectionTestResult>;
/**
 * Validate that query is read-only (SELECT, SHOW, DESCRIBE, EXPLAIN)
 */
export declare function validateReadOnlyQuery(sql: string): {
    valid: boolean;
    error?: string;
};
/**
 * Validate write query (INSERT, UPDATE)
 */
export declare function validateWriteQuery(sql: string): {
    valid: boolean;
    error?: string;
};
/**
 * Execute a SQL query
 */
export declare function executeQuery(sql: string, options?: QueryOptions): Promise<QueryResult>;
/**
 * Get database schema information
 */
export declare function getSchema(): Promise<SchemaInfo>;
/**
 * Get list of tables
 */
export declare function getTables(): Promise<TableInfo[]>;
/**
 * Get columns for a specific table
 */
export declare function getTableColumns(tableName: string, schemaName?: string): Promise<TableColumnInfo[]>;
/**
 * Get sample data from a table
 */
export declare function getSampleData(tableName: string, limit?: number, schemaName?: string): Promise<QueryResult>;
/**
 * Close all database connections
 */
export declare function closeConnections(): Promise<void>;
//# sourceMappingURL=db-connector.d.ts.map