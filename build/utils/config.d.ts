/**
 * Configuration management for DB MCP Server
 */
import type { DatabaseEngine, WriteMode } from '../types.js';
export interface Config {
    awsRegion?: string;
    dbHost?: string;
    dbPort?: number;
    dbName?: string;
    dbUser?: string;
    dbPassword?: string;
    dbEngine?: DatabaseEngine;
    dbSsl?: boolean;
    secretArn?: string;
    rdsInstanceIdentifier?: string;
    defaultLimit: number;
    defaultTimeout: number;
    writeMode: WriteMode;
    isReadReplica?: boolean;
}
export declare function getConfig(): Config;
export declare function hasDirectConnection(): boolean;
export declare function hasSecretArn(): boolean;
export declare function requiresAws(): boolean;
export declare function clearConfigCache(): void;
//# sourceMappingURL=config.d.ts.map