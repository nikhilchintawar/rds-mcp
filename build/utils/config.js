/**
 * Configuration management for DB MCP Server
 */
let cachedConfig = null;
export function getConfig() {
    if (cachedConfig) {
        return cachedConfig;
    }
    // AWS region - only required if using Secrets Manager or RDS API
    const awsRegion = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION;
    // Parse write mode from environment
    const writeModeEnv = process.env.DB_WRITE_MODE?.toLowerCase();
    let writeMode = 'disabled'; // Default to disabled for safety
    if (writeModeEnv === 'enabled') {
        writeMode = 'enabled';
    }
    else if (writeModeEnv === 'auto') {
        writeMode = 'auto';
    }
    // Parse database engine
    const engineEnv = process.env.DB_ENGINE?.toLowerCase();
    let dbEngine;
    if (engineEnv === 'postgresql' || engineEnv === 'postgres') {
        dbEngine = 'postgresql';
    }
    else if (engineEnv === 'mysql' || engineEnv === 'mariadb') {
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
export function hasDirectConnection() {
    const config = getConfig();
    return !!(config.dbHost && config.dbUser && config.dbPassword && config.dbName);
}
export function hasSecretArn() {
    const config = getConfig();
    return !!config.secretArn;
}
export function requiresAws() {
    const config = getConfig();
    return !!(config.secretArn || config.rdsInstanceIdentifier);
}
export function clearConfigCache() {
    cachedConfig = null;
}
//# sourceMappingURL=config.js.map