/**
 * Database Connector for PostgreSQL and MySQL
 */
import pg from 'pg';
import mysql from 'mysql2/promise';
import { getConfig } from './config.js';
import { getDatabaseConfig } from './aws-client.js';
const { Pool: PgPool } = pg;
// Connection pools
let pgPool = null;
let mysqlPool = null;
// Current connection config
let currentConfig = null;
// Initialization promise to prevent race conditions
let initPromise = null;
/**
 * Initialize database connection pool
 */
export async function initializeConnection(config) {
    currentConfig = config;
    if (config.engine === 'postgresql') {
        pgPool = new PgPool({
            host: config.host,
            port: config.port,
            database: config.database,
            user: config.username,
            password: config.password,
            ssl: config.ssl ? { rejectUnauthorized: false } : false,
            max: 10,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 10000,
        });
    }
    else if (config.engine === 'mysql') {
        mysqlPool = mysql.createPool({
            host: config.host,
            port: config.port,
            database: config.database,
            user: config.username,
            password: config.password,
            ssl: config.ssl ? { rejectUnauthorized: false } : undefined,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0,
            connectTimeout: 10000,
        });
    }
}
/**
 * Ensure database connection is initialized (lazy initialization)
 */
export async function ensureConnection() {
    if (currentConfig) {
        return; // Already initialized
    }
    if (initPromise) {
        return initPromise; // Initialization in progress
    }
    initPromise = (async () => {
        const config = await getDatabaseConfig();
        await initializeConnection(config);
    })();
    return initPromise;
}
/**
 * Test database connection
 */
export async function testConnection(config) {
    const startTime = Date.now();
    try {
        if (config.engine === 'postgresql') {
            const pool = new PgPool({
                host: config.host,
                port: config.port,
                database: config.database,
                user: config.username,
                password: config.password,
                ssl: config.ssl ? { rejectUnauthorized: false } : false,
                connectionTimeoutMillis: 10000,
            });
            const client = await pool.connect();
            const result = await client.query('SELECT version()');
            const version = result.rows[0]?.version;
            client.release();
            await pool.end();
            return {
                success: true,
                latencyMs: Date.now() - startTime,
                version,
            };
        }
        else if (config.engine === 'mysql') {
            const connection = await mysql.createConnection({
                host: config.host,
                port: config.port,
                database: config.database,
                user: config.username,
                password: config.password,
                ssl: config.ssl ? { rejectUnauthorized: false } : undefined,
                connectTimeout: 10000,
            });
            const [rows] = await connection.query('SELECT VERSION() as version');
            const version = rows[0]?.version;
            await connection.end();
            return {
                success: true,
                latencyMs: Date.now() - startTime,
                version,
            };
        }
        throw new Error(`Unsupported engine: ${config.engine}`);
    }
    catch (error) {
        return {
            success: false,
            latencyMs: Date.now() - startTime,
            error: error instanceof Error ? error.message : String(error),
        };
    }
}
/**
 * Validate that query is read-only (SELECT, SHOW, DESCRIBE, EXPLAIN)
 */
export function validateReadOnlyQuery(sql) {
    // Remove comments
    const sqlNoComments = sql
        .replace(/--.*$/gm, '')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .trim();
    // Normalize whitespace and split by semicolons
    const statements = sqlNoComments
        .split(';')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
    const allowedPrefixes = ['select', 'show', 'describe', 'desc', 'explain', 'with'];
    for (const stmt of statements) {
        const normalized = stmt.toLowerCase().replace(/\s+/g, ' ');
        const firstWord = normalized.split(' ')[0];
        if (!allowedPrefixes.includes(firstWord)) {
            return {
                valid: false,
                error: `Only SELECT, SHOW, DESCRIBE, and EXPLAIN queries are allowed. Found: ${firstWord.toUpperCase()}`,
            };
        }
        // Check for dangerous patterns even in SELECT
        const dangerousPatterns = [
            /\binto\s+outfile\b/i,
            /\binto\s+dumpfile\b/i,
            /\bload_file\s*\(/i,
        ];
        for (const pattern of dangerousPatterns) {
            if (pattern.test(stmt)) {
                return {
                    valid: false,
                    error: 'Query contains potentially dangerous patterns',
                };
            }
        }
    }
    return { valid: true };
}
/**
 * Validate write query (INSERT, UPDATE)
 */
export function validateWriteQuery(sql) {
    const sqlNoComments = sql
        .replace(/--.*$/gm, '')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .trim();
    const statements = sqlNoComments
        .split(';')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
    // Allowed write operations (no DELETE, DROP, TRUNCATE, ALTER)
    const allowedPrefixes = ['select', 'show', 'describe', 'desc', 'explain', 'with', 'insert', 'update'];
    for (const stmt of statements) {
        const normalized = stmt.toLowerCase().replace(/\s+/g, ' ');
        const firstWord = normalized.split(' ')[0];
        if (!allowedPrefixes.includes(firstWord)) {
            return {
                valid: false,
                error: `Operation not allowed: ${firstWord.toUpperCase()}. Only SELECT, INSERT, and UPDATE are permitted.`,
            };
        }
        // Block dangerous operations
        const blockedPatterns = [
            /\bdelete\b/i,
            /\bdrop\b/i,
            /\btruncate\b/i,
            /\balter\b/i,
            /\bcreate\b/i,
            /\bgrant\b/i,
            /\brevoke\b/i,
        ];
        for (const pattern of blockedPatterns) {
            if (pattern.test(stmt)) {
                return {
                    valid: false,
                    error: `Operation not allowed: ${pattern.source.replace(/\\b/g, '').toUpperCase()}`,
                };
            }
        }
    }
    return { valid: true };
}
/**
 * Execute a SQL query
 */
export async function executeQuery(sql, options = {}) {
    await ensureConnection();
    const config = getConfig();
    const limit = options.limit ?? config.defaultLimit;
    const timeout = options.timeout ?? config.defaultTimeout;
    const startTime = Date.now();
    if (!currentConfig) {
        throw new Error('Database connection not initialized');
    }
    if (currentConfig.engine === 'postgresql') {
        if (!pgPool) {
            throw new Error('PostgreSQL pool not initialized');
        }
        const client = await pgPool.connect();
        try {
            // Set statement timeout
            await client.query(`SET statement_timeout = ${timeout}`);
            // Add LIMIT if not present and query is a SELECT
            let finalSql = sql.trim();
            if (finalSql.toLowerCase().startsWith('select') &&
                !finalSql.toLowerCase().includes('limit')) {
                finalSql = `${finalSql} LIMIT ${limit}`;
            }
            const result = await client.query(finalSql);
            const columns = result.fields.map((field) => ({
                name: field.name,
                dataType: getPostgresTypeName(field.dataTypeID),
                nullable: true, // PostgreSQL doesn't provide this in query result
            }));
            return {
                columns,
                rows: result.rows,
                rowCount: result.rowCount ?? result.rows.length,
                executionTimeMs: Date.now() - startTime,
                truncated: result.rows.length >= limit,
            };
        }
        finally {
            client.release();
        }
    }
    else if (currentConfig.engine === 'mysql') {
        if (!mysqlPool) {
            throw new Error('MySQL pool not initialized');
        }
        const connection = await mysqlPool.getConnection();
        try {
            // Set query timeout
            await connection.query(`SET SESSION MAX_EXECUTION_TIME = ${timeout}`);
            // Add LIMIT if not present
            let finalSql = sql.trim();
            if (finalSql.toLowerCase().startsWith('select') &&
                !finalSql.toLowerCase().includes('limit')) {
                finalSql = `${finalSql} LIMIT ${limit}`;
            }
            const [rows, fields] = await connection.query(finalSql);
            const columns = fields.map((field) => ({
                name: field.name,
                dataType: getMySQLTypeName(field.type),
                nullable: typeof field.flags === 'number' ? !(field.flags & 1) : true, // NOT_NULL_FLAG = 1
            }));
            const resultRows = Array.isArray(rows) ? rows : [rows];
            return {
                columns,
                rows: resultRows,
                rowCount: resultRows.length,
                executionTimeMs: Date.now() - startTime,
                truncated: resultRows.length >= limit,
            };
        }
        finally {
            connection.release();
        }
    }
    throw new Error(`Unsupported database engine: ${currentConfig.engine}`);
}
/**
 * Get database schema information
 */
export async function getSchema() {
    await ensureConnection();
    if (!currentConfig) {
        throw new Error('Database connection not initialized');
    }
    if (currentConfig.engine === 'postgresql') {
        return getPostgresSchema();
    }
    else if (currentConfig.engine === 'mysql') {
        return getMySQLSchema();
    }
    throw new Error(`Unsupported database engine: ${currentConfig.engine}`);
}
async function getPostgresSchema() {
    if (!pgPool) {
        throw new Error('PostgreSQL pool not initialized');
    }
    // Get tables and views
    const tablesResult = await pgPool.query(`
    SELECT
      table_schema as schema,
      table_name as name,
      table_type as type
    FROM information_schema.tables
    WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
    ORDER BY table_schema, table_name
  `);
    const tables = tablesResult.rows.map((row) => ({
        schema: row.schema,
        name: row.name,
        type: row.type === 'VIEW' ? 'view' : 'table',
    }));
    // Get columns
    const columnsResult = await pgPool.query(`
    SELECT
      c.table_schema as schema,
      c.table_name as table,
      c.column_name as name,
      c.data_type as data_type,
      c.is_nullable = 'YES' as nullable,
      c.column_default as default_value,
      CASE WHEN pk.column_name IS NOT NULL THEN true ELSE false END as is_primary_key,
      CASE WHEN fk.column_name IS NOT NULL THEN true ELSE false END as is_foreign_key
    FROM information_schema.columns c
    LEFT JOIN (
      SELECT kcu.table_schema, kcu.table_name, kcu.column_name
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu
        ON tc.constraint_name = kcu.constraint_name
        AND tc.table_schema = kcu.table_schema
      WHERE tc.constraint_type = 'PRIMARY KEY'
    ) pk ON c.table_schema = pk.table_schema
        AND c.table_name = pk.table_name
        AND c.column_name = pk.column_name
    LEFT JOIN (
      SELECT kcu.table_schema, kcu.table_name, kcu.column_name
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu
        ON tc.constraint_name = kcu.constraint_name
        AND tc.table_schema = kcu.table_schema
      WHERE tc.constraint_type = 'FOREIGN KEY'
    ) fk ON c.table_schema = fk.table_schema
        AND c.table_name = fk.table_name
        AND c.column_name = fk.column_name
    WHERE c.table_schema NOT IN ('pg_catalog', 'information_schema')
    ORDER BY c.table_schema, c.table_name, c.ordinal_position
  `);
    const columns = columnsResult.rows.map((row) => ({
        schema: row.schema,
        table: row.table,
        name: row.name,
        dataType: row.data_type,
        nullable: row.nullable,
        defaultValue: row.default_value,
        isPrimaryKey: row.is_primary_key,
        isForeignKey: row.is_foreign_key,
    }));
    return { tables, columns };
}
async function getMySQLSchema() {
    if (!mysqlPool) {
        throw new Error('MySQL pool not initialized');
    }
    // Get tables and views
    const [tablesRows] = await mysqlPool.query(`
    SELECT
      TABLE_SCHEMA as \`schema\`,
      TABLE_NAME as name,
      TABLE_TYPE as type
    FROM information_schema.TABLES
    WHERE TABLE_SCHEMA = DATABASE()
    ORDER BY TABLE_NAME
  `);
    const tables = tablesRows.map((row) => ({
        schema: row.schema,
        name: row.name,
        type: row.type === 'VIEW' ? 'view' : 'table',
    }));
    // Get columns
    const [columnsRows] = await mysqlPool.query(`
    SELECT
      c.TABLE_SCHEMA as \`schema\`,
      c.TABLE_NAME as \`table\`,
      c.COLUMN_NAME as name,
      c.DATA_TYPE as data_type,
      c.IS_NULLABLE = 'YES' as nullable,
      c.COLUMN_DEFAULT as default_value,
      c.COLUMN_KEY = 'PRI' as is_primary_key,
      c.COLUMN_KEY = 'MUL' as is_foreign_key
    FROM information_schema.COLUMNS c
    WHERE c.TABLE_SCHEMA = DATABASE()
    ORDER BY c.TABLE_NAME, c.ORDINAL_POSITION
  `);
    const columns = columnsRows.map((row) => ({
        schema: row.schema,
        table: row.table,
        name: row.name,
        dataType: row.data_type,
        nullable: !!row.nullable,
        defaultValue: row.default_value ?? undefined,
        isPrimaryKey: !!row.is_primary_key,
        isForeignKey: !!row.is_foreign_key,
    }));
    return { tables, columns };
}
/**
 * Get list of tables
 */
export async function getTables() {
    const schema = await getSchema();
    return schema.tables;
}
/**
 * Get columns for a specific table
 */
export async function getTableColumns(tableName, schemaName) {
    const schema = await getSchema();
    return schema.columns.filter((col) => col.table === tableName && (schemaName === undefined || col.schema === schemaName));
}
/**
 * Get sample data from a table
 */
export async function getSampleData(tableName, limit = 10, schemaName) {
    let qualifiedName = tableName;
    if (schemaName) {
        qualifiedName = `"${schemaName}"."${tableName}"`;
    }
    return executeQuery(`SELECT * FROM ${qualifiedName} LIMIT ${limit}`);
}
/**
 * Close all database connections
 */
export async function closeConnections() {
    if (pgPool) {
        await pgPool.end();
        pgPool = null;
    }
    if (mysqlPool) {
        await mysqlPool.end();
        mysqlPool = null;
    }
    currentConfig = null;
}
// Helper functions for type mapping
function getPostgresTypeName(typeId) {
    const typeMap = {
        16: 'boolean',
        20: 'bigint',
        21: 'smallint',
        23: 'integer',
        25: 'text',
        700: 'real',
        701: 'double precision',
        1042: 'char',
        1043: 'varchar',
        1082: 'date',
        1083: 'time',
        1114: 'timestamp',
        1184: 'timestamptz',
        1700: 'numeric',
        2950: 'uuid',
        3802: 'jsonb',
        114: 'json',
    };
    return typeMap[typeId] || `unknown(${typeId})`;
}
function getMySQLTypeName(type) {
    if (type === undefined)
        return 'unknown';
    const typeMap = {
        0: 'decimal',
        1: 'tinyint',
        2: 'smallint',
        3: 'int',
        4: 'float',
        5: 'double',
        6: 'null',
        7: 'timestamp',
        8: 'bigint',
        9: 'mediumint',
        10: 'date',
        11: 'time',
        12: 'datetime',
        13: 'year',
        15: 'varchar',
        16: 'bit',
        245: 'json',
        246: 'decimal',
        252: 'blob',
        253: 'varchar',
        254: 'char',
    };
    return typeMap[type] || `unknown(${type})`;
}
//# sourceMappingURL=db-connector.js.map