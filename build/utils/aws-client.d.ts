/**
 * AWS SDK Client Management (Optional - only for Secrets Manager / RDS API)
 *
 * Supports authentication via:
 * 1. Environment variables (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_SESSION_TOKEN)
 * 2. AWS Profile (~/.aws/credentials with AWS_PROFILE)
 * 3. AWS SSO (after `aws sso login --profile name`)
 * 4. IAM Roles (automatic on EC2/ECS/Lambda)
 * 5. Web Identity Tokens (EKS with IRSA)
 */
import { RDSClient } from '@aws-sdk/client-rds';
import { SecretsManagerClient } from '@aws-sdk/client-secrets-manager';
import type { DatabaseConnectionConfig } from '../types.js';
export declare function getRDSClient(): RDSClient;
export declare function getSecretsManagerClient(): SecretsManagerClient;
/**
 * Retrieve database credentials from AWS Secrets Manager
 */
export declare function getCredentialsFromSecretsManager(secretArn: string): Promise<DatabaseConnectionConfig>;
/**
 * Get database connection config from environment or Secrets Manager
 */
export declare function getDatabaseConfig(): Promise<DatabaseConnectionConfig>;
//# sourceMappingURL=aws-client.d.ts.map