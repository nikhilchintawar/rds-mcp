/**
 * Configuration management for RDS MCP Server
 */

import type { DatabaseEngine, WriteMode } from '../types.js';

export interface Config {
  // AWS Configuration
  awsRegion: string;

  // Database Connection (direct connection mode)
  dbHost?: string;
  dbPort?: number;
  dbName?: string;
  dbUser?: string;
  dbPassword?: string;
  dbEngine?: DatabaseEngine;
  dbSsl?: boolean;

  // AWS Secrets Manager (alternative to direct credentials)
  secretArn?: string;

  // RDS Instance identifier (for RDS API operations)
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

  const awsRegion = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION;

  if (!awsRegion) {
    throw new Error('AWS_REGION or AWS_DEFAULT_REGION environment variable is required');
  }

  // Parse write mode from environment
  const writeModeEnv = process.env.RDS_WRITE_MODE?.toLowerCase();
  let writeMode: WriteMode = 'auto'; // Default to auto (detect read replica)
  if (writeModeEnv === 'enabled') {
    writeMode = 'enabled';
  } else if (writeModeEnv === 'disabled') {
    writeMode = 'disabled';
  }

  // Parse database engine
  const engineEnv = process.env.RDS_DB_ENGINE?.toLowerCase();
  let dbEngine: DatabaseEngine | undefined;
  if (engineEnv === 'postgresql' || engineEnv === 'postgres') {
    dbEngine = 'postgresql';
  } else if (engineEnv === 'mysql' || engineEnv === 'mariadb') {
    dbEngine = 'mysql';
  }

  cachedConfig = {
    awsRegion,

    // Direct database connection
    dbHost: process.env.RDS_DB_HOST,
    dbPort: process.env.RDS_DB_PORT ? parseInt(process.env.RDS_DB_PORT, 10) : undefined,
    dbName: process.env.RDS_DB_NAME,
    dbUser: process.env.RDS_DB_USER,
    dbPassword: process.env.RDS_DB_PASSWORD,
    dbEngine,
    dbSsl: process.env.RDS_DB_SSL !== 'false', // Default to true

    // Secrets Manager
    secretArn: process.env.RDS_SECRET_ARN,

    // RDS Instance
    rdsInstanceIdentifier: process.env.RDS_INSTANCE_IDENTIFIER,

    // Query defaults
    defaultLimit: parseInt(process.env.RDS_DEFAULT_LIMIT || '1000', 10),
    defaultTimeout: parseInt(process.env.RDS_DEFAULT_TIMEOUT || '30000', 10),

    // Write protection
    writeMode,

    // Read replica flag (can be explicitly set)
    isReadReplica: process.env.RDS_IS_READ_REPLICA === 'true' ? true : undefined,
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

export function clearConfigCache(): void {
  cachedConfig = null;
}
