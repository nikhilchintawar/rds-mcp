/**
 * AWS SDK Client Management
 *
 * Supports authentication via:
 * 1. Environment variables (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_SESSION_TOKEN)
 * 2. AWS Profile (~/.aws/credentials with AWS_PROFILE)
 * 3. AWS SSO (after `aws sso login --profile name`)
 * 4. IAM Roles (automatic on EC2/ECS/Lambda)
 * 5. Web Identity Tokens (EKS with IRSA)
 */

import { RDSClient } from '@aws-sdk/client-rds';
import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';
import { getConfig } from './config.js';
import type { DatabaseConnectionConfig, DatabaseEngine } from '../types.js';

// Singleton clients
let rdsClient: RDSClient | null = null;
let secretsClient: SecretsManagerClient | null = null;

export function getRDSClient(): RDSClient {
  if (!rdsClient) {
    const config = getConfig();
    rdsClient = new RDSClient({
      region: config.awsRegion,
    });
  }
  return rdsClient;
}

export function getSecretsManagerClient(): SecretsManagerClient {
  if (!secretsClient) {
    const config = getConfig();
    secretsClient = new SecretsManagerClient({
      region: config.awsRegion,
    });
  }
  return secretsClient;
}

// Interface for RDS secrets stored in Secrets Manager
interface RDSSecret {
  username: string;
  password: string;
  engine: string;
  host: string;
  port: number;
  dbname?: string;
  dbInstanceIdentifier?: string;
}

/**
 * Retrieve database credentials from AWS Secrets Manager
 */
export async function getCredentialsFromSecretsManager(
  secretArn: string
): Promise<DatabaseConnectionConfig> {
  const client = getSecretsManagerClient();

  const command = new GetSecretValueCommand({
    SecretId: secretArn,
  });

  const response = await client.send(command);

  if (!response.SecretString) {
    throw new Error('Secret does not contain a string value');
  }

  const secret: RDSSecret = JSON.parse(response.SecretString);

  // Map RDS engine names to our engine types
  let engine: DatabaseEngine;
  if (secret.engine.includes('postgres')) {
    engine = 'postgresql';
  } else if (secret.engine.includes('mysql') || secret.engine.includes('mariadb')) {
    engine = 'mysql';
  } else {
    throw new Error(`Unsupported database engine: ${secret.engine}`);
  }

  return {
    engine,
    host: secret.host,
    port: secret.port,
    database: secret.dbname || 'postgres',
    username: secret.username,
    password: secret.password,
    ssl: true,
  };
}

/**
 * Get database connection config from environment or Secrets Manager
 */
export async function getDatabaseConfig(): Promise<DatabaseConnectionConfig> {
  const config = getConfig();

  // Try Secrets Manager first if ARN is provided
  if (config.secretArn) {
    return getCredentialsFromSecretsManager(config.secretArn);
  }

  // Fall back to environment variables
  if (!config.dbHost || !config.dbUser || !config.dbPassword || !config.dbName || !config.dbEngine) {
    throw new Error(
      'Database connection requires either RDS_SECRET_ARN or ' +
      'RDS_DB_HOST, RDS_DB_USER, RDS_DB_PASSWORD, RDS_DB_NAME, and RDS_DB_ENGINE'
    );
  }

  return {
    engine: config.dbEngine,
    host: config.dbHost,
    port: config.dbPort || (config.dbEngine === 'postgresql' ? 5432 : 3306),
    database: config.dbName,
    username: config.dbUser,
    password: config.dbPassword,
    ssl: config.dbSsl,
  };
}
