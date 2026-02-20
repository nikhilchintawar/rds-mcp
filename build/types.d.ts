/**
 * RDS MCP Server Types
 */
export type DatabaseEngine = 'postgresql' | 'mysql';
export interface DatabaseConnectionConfig {
    engine: DatabaseEngine;
    host: string;
    port: number;
    database: string;
    username: string;
    password: string;
    ssl?: boolean;
}
export interface RDSInstance {
    identifier: string;
    engine: string;
    engineVersion: string;
    status: string;
    endpoint?: {
        address: string;
        port: number;
    };
    isReadReplica: boolean;
    readReplicaSourceIdentifier?: string;
    readReplicaIdentifiers?: string[];
    instanceClass: string;
    allocatedStorage: number;
    availabilityZone?: string;
    multiAZ: boolean;
    publiclyAccessible: boolean;
}
export interface QueryResult {
    columns: ColumnInfo[];
    rows: Record<string, unknown>[];
    rowCount: number;
    executionTimeMs: number;
    truncated: boolean;
}
export interface ColumnInfo {
    name: string;
    dataType: string;
    nullable: boolean;
}
export interface TableInfo {
    schema: string;
    name: string;
    type: 'table' | 'view';
    rowCount?: number;
}
export interface SchemaInfo {
    tables: TableInfo[];
    columns: TableColumnInfo[];
}
export interface TableColumnInfo {
    schema: string;
    table: string;
    name: string;
    dataType: string;
    nullable: boolean;
    defaultValue?: string;
    isPrimaryKey: boolean;
    isForeignKey: boolean;
}
export interface QueryOptions {
    limit?: number;
    timeout?: number;
    readOnly?: boolean;
}
export interface ConnectionTestResult {
    success: boolean;
    latencyMs: number;
    version?: string;
    error?: string;
}
export type WriteMode = 'enabled' | 'disabled' | 'auto';
//# sourceMappingURL=types.d.ts.map