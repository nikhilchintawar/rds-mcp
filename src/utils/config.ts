/**
 * Configuration management for DB MCP Server
 */

import type { DatabaseEngine, WriteMode } from '../types.js';

export interface Config {
  // AWS Configuration (optional - only needed for Secrets Manager or RDS API)
  awsRegion?: string;

  // Database Connection
  dbHost?: string;
  dbPort?: number;
  dbName?: string;
  dbUser?: string;
  dbPassword?: string;
  dbEngine?: DatabaseEngine;
  dbSsl?: boolean;

  // AWS Secrets Manager (alternative to direct credentials)
  secretArn?: string;

  // RDS Instance identifier (for RDS API operations - optional)
  rdsInstanceIdentifier?: string;

  // Query defaults
  defaultLimit: number;
  defaultTimeout: number;

  // Write protection
  writeMode: WriteMode;

  // Read replica handling
  isReadReplica?: boolean;
}

let cachedConfig: Config | null = null;

export function getConfig(): Config {
  if (cachedConfig) {
    return cachedConfig;
  }

  // AWS region - only required if using Secrets Manager or RDS API
  const awsRegion = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION;

  // Parse write mode from environment
  const writeModeEnv = process.env.DB_WRITE_MODE?.toLowerCase();
  let writeMode: WriteMode = 'disabled'; // Default to disabled for safety
  if (writeModeEnv === 'enabled') {
    writeMode = 'enabled';
  } else if (writeModeEnv === 'auto') {
    writeMode = 'auto';
  }

  // Parse database engine
  const engineEnv = process.env.DB_ENGINE?.toLowerCase();
  let dbEngine: DatabaseEngine | undefined;
  if (engineEnv === 'postgresql' || engineEnv === 'postgres') {
    dbEngine = 'postgresql';
  } else if (engineEnv === 'mysql' || engineEnv === 'mariadb') {
    dbEngine = 'mysql';
  }

  cachedConfig = {
    // AWS (optional)
    awsRegion,

    // Direct database connection
    dbHost: process.env.DB_HOST,
    dbPort: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : undefined,
    dbName: process.env.DB_NAME,
    dbUser: process.env.DB_USER,
    dbPassword: process.env.DB_PASSWORD,
    dbEngine,
    dbSsl: process.env.DB_SSL !== 'false', // Default to true

    // Secrets Manager
    secretArn: process.env.DB_SECRET_ARN,

    // RDS Instance (optional)
    rdsInstanceIdentifier: process.env.DB_RDS_INSTANCE_IDENTIFIER,

    // Query defaults
    defaultLimit: parseInt(process.env.DB_DEFAULT_LIMIT || '1000', 10),
    defaultTimeout: parseInt(process.env.DB_DEFAULT_TIMEOUT || '30000', 10),

    // Write protection
    writeMode,

    // Read replica flag (can be explicitly set)
    isReadReplica: process.env.DB_IS_READ_REPLICA === 'true' ? true : undefined,
  };

  return cachedConfig;
}

export function hasDirectConnection(): boolean {
  const config = getConfig();
  return !!(config.dbHost && config.dbUser && config.dbPassword && config.dbName);
}

export function hasSecretArn(): boolean {
  const config = getConfig();
  return !!config.secretArn;
}

export function requiresAws(): boolean {
  const config = getConfig();
  return !!(config.secretArn || config.rdsInstanceIdentifier);
}

export function clearConfigCache(): void {
  cachedConfig = null;
}
