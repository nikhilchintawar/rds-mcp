# RDS MCP Server

A Model Context Protocol (MCP) server for AWS RDS database operations. Execute queries, introspect schemas, and manage data with built-in safety controls for PostgreSQL and MySQL databases.

## Features

- **rds_list_instances** - List RDS database instances in your AWS account
- **rds_test_connection** - Test database connectivity and get version info
- **rds_execute_query** - Execute read-only SQL queries (SELECT, SHOW, DESCRIBE, EXPLAIN)
- **rds_execute_write** - Execute write queries (INSERT/UPDATE only, DELETE blocked)
- **rds_get_schema** - Get full database schema with tables, views, and columns
- **rds_get_tables** - List tables and views with filtering options
- **rds_get_columns** - Get column details for a specific table
- **rds_sample_data** - Get sample rows from a table

## Installation

### Using npx (Recommended)

No installation required. Add directly to your config:

**Claude Desktop** (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS):

```json
{
  "mcpServers": {
    "rds": {
      "command": "npx",
      "args": ["-y", "github:nikhilchintawar/rds-mcp"],
      "env": {
        "AWS_REGION": "us-east-1",
        "AWS_PROFILE": "your-profile",
        "RDS_SECRET_ARN": "arn:aws:secretsmanager:us-east-1:123456789012:secret:rds/mydb"
      }
    }
  }
}
```

**Claude Code** (`~/.claude/settings.json`):

```json
{
  "mcpServers": {
    "rds": {
      "command": "npx",
      "args": ["-y", "github:nikhilchintawar/rds-mcp"],
      "env": {
        "AWS_REGION": "us-east-1",
        "AWS_PROFILE": "your-profile",
        "RDS_SECRET_ARN": "arn:aws:secretsmanager:us-east-1:123456789012:secret:rds/mydb"
      }
    }
  }
}
```

### Manual Installation

```bash
# Clone the repository
git clone https://github.com/nikhilchintawar/rds-mcp.git
cd rds-mcp

# Install dependencies
npm install

# Build
npm run build
```

Then add to your config:

```json
{
  "mcpServers": {
    "rds": {
      "command": "node",
      "args": ["/absolute/path/to/rds-mcp/build/index.js"],
      "env": {
        "AWS_REGION": "us-east-1",
        "AWS_PROFILE": "your-profile",
        "RDS_DB_HOST": "mydb.xxx.rds.amazonaws.com",
        "RDS_DB_PORT": "5432",
        "RDS_DB_NAME": "mydb",
        "RDS_DB_USER": "admin",
        "RDS_DB_PASSWORD": "password",
        "RDS_DB_ENGINE": "postgresql"
      }
    }
  }
}
```

## Configuration

### Config File Locations

- **Claude Desktop (macOS):** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Claude Desktop (Windows):** `%APPDATA%\Claude\claude_desktop_config.json`
- **Claude Code:** `~/.claude/settings.json`

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `AWS_REGION` | Yes | AWS region (e.g., `us-east-1`) |
| `RDS_SECRET_ARN` | No* | AWS Secrets Manager ARN for DB credentials |
| `RDS_DB_HOST` | No* | Database hostname |
| `RDS_DB_PORT` | No | Database port (default: 5432 for PostgreSQL, 3306 for MySQL) |
| `RDS_DB_NAME` | No* | Database name |
| `RDS_DB_USER` | No* | Database username |
| `RDS_DB_PASSWORD` | No* | Database password |
| `RDS_DB_ENGINE` | No* | `postgresql` or `mysql` |
| `RDS_DB_SSL` | No | Enable SSL (default: true) |
| `RDS_INSTANCE_IDENTIFIER` | No | RDS instance ID for read replica detection |
| `RDS_WRITE_MODE` | No | `enabled`, `disabled`, or `auto` (default) |
| `RDS_DEFAULT_LIMIT` | No | Default query row limit (default: 1000) |
| `RDS_DEFAULT_TIMEOUT` | No | Default query timeout in ms (default: 30000) |

*Either `RDS_SECRET_ARN` OR the direct connection variables (`RDS_DB_HOST`, `RDS_DB_NAME`, `RDS_DB_USER`, `RDS_DB_PASSWORD`, `RDS_DB_ENGINE`) are required for database tools.

### AWS Authentication

The server uses the AWS SDK's default credential provider chain. Choose one method:

**Option 1: AWS Profile** (Recommended)
```json
{
  "env": {
    "AWS_REGION": "us-east-1",
    "AWS_PROFILE": "your-profile-name"
  }
}
```

**Option 2: Temporary Credentials**
```json
{
  "env": {
    "AWS_REGION": "us-east-1",
    "AWS_ACCESS_KEY_ID": "your-access-key",
    "AWS_SECRET_ACCESS_KEY": "your-secret-key",
    "AWS_SESSION_TOKEN": "your-session-token"
  }
}
```

**Option 3: AWS SSO**
```bash
# Login first
aws sso login --profile your-sso-profile
```
```json
{
  "env": {
    "AWS_REGION": "us-east-1",
    "AWS_PROFILE": "your-sso-profile"
  }
}
```

**Option 4: IAM Role** - Automatic when running on EC2, ECS, or Lambda.

### Database Credentials

**Option 1: AWS Secrets Manager** (Recommended)
```json
{
  "env": {
    "RDS_SECRET_ARN": "arn:aws:secretsmanager:us-east-1:123456789012:secret:rds/mydb"
  }
}
```

**Option 2: Direct Credentials**
```json
{
  "env": {
    "RDS_DB_HOST": "mydb.xxx.rds.amazonaws.com",
    "RDS_DB_PORT": "5432",
    "RDS_DB_NAME": "mydb",
    "RDS_DB_USER": "admin",
    "RDS_DB_PASSWORD": "password",
    "RDS_DB_ENGINE": "postgresql"
  }
}
```

## Usage Examples

Once configured, you can use natural language to interact with your RDS database:

- "List all RDS instances in my account"
- "Show me the database schema"
- "Get all tables in the public schema"
- "Show me sample data from the users table"
- "Run a query to find all orders from last week"
- "Insert a new record into the settings table"

## Available Tools

### `rds_list_instances`

List RDS database instances in the AWS account.

| Parameter | Required | Description |
|-----------|----------|-------------|
| `identifier` | No | Filter by instance identifier |
| `engine` | No | Filter by engine (postgres, mysql) |

### `rds_test_connection`

Test database connection and return status, latency, and version.

| Parameter | Required | Description |
|-----------|----------|-------------|
| (none) | - | Uses configured connection |

### `rds_execute_query`

Execute read-only SQL queries.

| Parameter | Required | Description |
|-----------|----------|-------------|
| `sql` | Yes | SELECT, SHOW, DESCRIBE, or EXPLAIN query |
| `limit` | No | Max rows (default: 1000, max: 10000) |
| `timeout` | No | Query timeout in ms (default: 30000) |

### `rds_execute_write`

Execute write operations (INSERT/UPDATE only).

| Parameter | Required | Description |
|-----------|----------|-------------|
| `sql` | Yes | INSERT or UPDATE query |
| `timeout` | No | Query timeout in ms (default: 30000) |

**Note**: DELETE, DROP, TRUNCATE, and ALTER are blocked. Fails gracefully on read replicas.

### `rds_get_schema`

Get full database schema including tables, views, and columns.

| Parameter | Required | Description |
|-----------|----------|-------------|
| `schemaName` | No | Filter by schema (e.g., "public") |

### `rds_get_tables`

List tables and views.

| Parameter | Required | Description |
|-----------|----------|-------------|
| `schemaName` | No | Filter by schema |
| `type` | No | `table`, `view`, or `all` (default) |

### `rds_get_columns`

Get column details for a specific table.

| Parameter | Required | Description |
|-----------|----------|-------------|
| `table` | Yes | Table name |
| `schemaName` | No | Schema name |

### `rds_sample_data`

Get sample rows from a table.

| Parameter | Required | Description |
|-----------|----------|-------------|
| `table` | Yes | Table name |
| `schemaName` | No | Schema name |
| `limit` | No | Number of rows (default: 10, max: 100) |

## Write Protection

The server includes multiple safety mechanisms:

| Mode | Behavior |
|------|----------|
| `auto` (default) | Allows INSERT/UPDATE except on read replicas |
| `disabled` | Blocks all write operations |
| `enabled` | Allows INSERT/UPDATE on any instance |

**Always blocked**: DELETE, DROP, TRUNCATE, ALTER, CREATE, GRANT, REVOKE

Read replica detection works via:
1. `RDS_IS_READ_REPLICA=true` environment variable
2. Automatic detection via RDS API (requires `RDS_INSTANCE_IDENTIFIER`)

## Development

```bash
# Watch mode for development
npm run dev

# Build for production
npm run build

# Test with MCP Inspector
AWS_REGION=us-east-1 AWS_PROFILE=your-profile \
  npx @modelcontextprotocol/inspector node build/index.js
```

## License

MIT
