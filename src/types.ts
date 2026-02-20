/**
 * RDS MCP Server Types
 */

// Database engine types supported
export type DatabaseEngine = 'postgresql' | 'mysql';

// Connection configuration for direct database connection
export interface DatabaseConnectionConfig {
  engine: DatabaseEngine;
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  ssl?: boolean;
}

// RDS Instance information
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

// Query execution result
export interface QueryResult {
  columns: ColumnInfo[];
  rows: Record<string, unknown>[];
  rowCount: number;
  executionTimeMs: number;
  truncated: boolean;
}

// Column metadata
export interface ColumnInfo {
  name: string;
  dataType: string;
  nullable: boolean;
}

// Table information
export interface TableInfo {
  schema: string;
  name: string;
  type: 'table' | 'view';
  rowCount?: number;
}

// Schema information
export interface SchemaInfo {
  tables: TableInfo[];
  columns: TableColumnInfo[];
}

// Table column details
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

// Query options
export interface QueryOptions {
  limit?: number;
  timeout?: number;
  readOnly?: boolean;
}

// Connection test result
export interface ConnectionTestResult {
  success: boolean;
  latencyMs: number;
  version?: string;
  error?: string;
}

// Write operation mode
export type WriteMode = 'enabled' | 'disabled' | 'auto';
