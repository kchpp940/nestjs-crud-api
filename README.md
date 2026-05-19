## Table of contents

- [Description](#Description)
- [Technology Stack](#Technology-Stack)
- [Quick Start](#Quick-Start)
  - [Prerequisites](#Prerequisites)
  - [1. Configure Environment Variables](#1-Configure-Environment-Variables)
  - [2. Start Database (Docker)](#2-Start-Database-Docker)
  - [3. Start Nest.js API](#3-Start-Nestjs-API)
- [Environment Variables Reference](#Environment-Variables-Reference)
- [Database Schema](#Database-Schema)
- [API Endpoints](#API-Endpoints)
- [OpenAPI Specification](#OpenAPI-Specification)
- [Adminer (Database GUI)](#Adminer-Database-GUI)
- [Unit Testing](#Unit-Testing)
- [Troubleshooting](#Troubleshooting)

## Description

A [Nest.js](https://github.com/nestjs/nest) REST API demo project that is linked to a Docker MySQL database. The API performs CRUD operations on a table named "products" in the database.

## Technology Stack

- **Nest.js** - Node.js framework with TypeScript
- **MySQL 8.0** - Relational database
- **TypeORM** - ORM library for TypeScript
- **Docker** - Containerization for database
- **class-validator** - Request validation
- **Jest** - Testing framework

## Quick Start

### Prerequisites

- Node.js (v16+)
- Docker and Docker Compose
- npm or yarn

### 1. Configure Environment Variables

Copy the example environment file (contains working default values for local development):

```bash
cp .env.example .env
```

The `.env.example` file includes pre-configured values suitable for local development. You can use it as-is or customize the values. See [Environment Variables Reference](#Environment-Variables-Reference) for details.

> **Important**: The same `.env` file is used by Docker Compose, TypeORM, and the Nest.js application. There is no need to maintain separate configuration files.
>
> **⚠️  Critical**: The application code has **no fallback defaults**. If the `.env` file is missing or incomplete, the application will **fail to start** with a clear error message listing all missing variables.

### (Optional) Verify Configuration Consistency

Before starting services, you can run the built-in configuration check to verify all configuration files are aligned:

```bash
npm run check-config
```

This command checks:
- All required files exist
- Variables in `docker-compose.yml` are defined in `.env.example`
- Variables used by TypeORM are defined in `.env.example`
- Validation rules in `env.validation.ts` matches `.env.example`
- No fallback defaults exist in TypeORM config
- Port mapping format is correct
- `init/seed.sql` mount is configured

Expected output:
```
✅ 所有配置检查通过!
```

### 2. Start Database (Docker)

Start the MySQL database and Adminer GUI using Docker Compose:

```bash
docker-compose up -d
```

This will:
- Start a MySQL 8.0 container on port `${MYSQL_PORT}` (default: 3306)
- Initialize the database with schema and seed data from `./init/seed.sql`
- Start Adminer on port 8080 for database management
- Create a persistent volume for database data

Wait for the database to be ready (approximately 30 seconds). You can check the status:

```bash
docker-compose ps
```

### 3. Start Nest.js API

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run start:dev
```

Or for production:

```bash
npm run build
npm run start:prod
```

The API will be running at `http://localhost:${API_PORT}` (default: 3000).

> **Configuration Validation**: On startup, the application will validate all required environment variables. If any are missing or invalid, the application will exit with a clear error message indicating what needs to be fixed.

## Environment Variables Reference

All configuration is managed through a single `.env` file.

> **Key Principle**: `.env.example` provides **sample values** for quick local setup, but the **application code has NO fallback defaults**. If `.env` is missing or incomplete, the application will fail to start with a clear error.

| Variable           | Required | Example Value (in .env.example) | Description                                                                 |
| ------------------ | -------- | ------------------------------- | --------------------------------------------------------------------------- |
| `MYSQL_ROOT_PASSWORD` | ✅ Yes  | `root123`                       | MySQL root user password (used by Docker for container initialization)     |
| `MYSQL_USER`       | ✅ Yes    | `app_user`                      | MySQL application username (grants access to `MYSQL_DATABASE`)             |
| `MYSQL_PASSWORD`   | ✅ Yes    | `app_pass123`                   | MySQL application user password                                             |
| `MYSQL_DATABASE`   | ✅ Yes    | `products_db`                   | MySQL database name. `init/seed.sql` runs in this database context         |
| `MYSQL_PORT`       | ✅ Yes    | `3306`                          | MySQL host port (maps to container port 3306)                               |
| `MYSQL_HOST`       | ✅ Yes    | `localhost`                     | MySQL host: `localhost` (local dev) or `mysql-products-db` (Docker network) |
| `API_PORT`         | ✅ Yes    | `3000`                          | Nest.js API server port                                                     |
| `NODE_ENV`         | ⚪ No     | `development`                   | Node environment: `development` \| `production` \| `test`                  |

### Configuration Flow

```
.env (single source of truth)
  ├─→ npm run check-config        ← 配置一致性检查（可选，不依赖 Docker）
  │     ├─→ 验证 .env.example, docker-compose.yml, typeorm.config.ts, env.validation.ts 变量一致
  │     ├─→ 检查无兜底默认值
  │     ├─→ 检查端口映射格式
  │     └─→ 检查 seed.sql 挂载配置
  ├─→ docker-compose.yml
  │    ├─→ MySQL container environment vars
  │    ├─→ Port mapping: ${MYSQL_PORT}:3306
  │    └─→ Volume mount: ./init → /docker-entrypoint-initdb.d (seed.sql auto-runs)
  └─→ Nest.js ConfigModule
       ├─→ env.validation.ts (startup validation, no fallbacks)
       └─→ typeorm.config.ts (database connection, no fallbacks)
```

## Database Schema

The database has one table called `products`. The schema is defined in `init/seed.sql` and automatically applied when the MySQL container starts for the first time:

| Column Name | Data Type    | Attributes               |
| ----------- | ------------ | ------------------------ |
| product_id  | INT          | PRIMARY KEY, AUTO_INCREMENT |
| name        | VARCHAR(255) | NOT NULL                 |
| price       | FLOAT(10,2)  | NOT NULL                 |
| description | TEXT         | NULLABLE                 |
| created_at  | DATETIME     | DEFAULT CURRENT_TIMESTAMP |
| updated_at  | DATETIME     | DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP |

The `init/seed.sql` script also inserts 4 sample products. It is mounted into the MySQL container via `docker-compose.yml` and executes in the context of `${MYSQL_DATABASE}`.

## API Endpoints

| Method | Endpoint              | Description                          |
| ------ | --------------------- | ------------------------------------ |
| GET    | `/products`           | Get all products                     |
| GET    | `/products/:id`       | Get a single product by ID           |
| POST   | `/products`           | Create a new product                 |
| PATCH  | `/products/:id`       | Update an existing product           |
| DELETE | `/products/:id`       | Delete a product                     |

**Request Body for POST/PATCH:**

```json
{
  "name": "Product Name",
  "price": 19.99,
  "description": "Product description"
}
```

## OpenAPI Specification

This project is configured with Swagger for OpenAPI Specification. Access the Swagger UI at:

```
http://localhost:${API_PORT}/api/
```

## Adminer (Database GUI)

Adminer is available for database management at:

```
http://localhost:8080/
```

Login with the following credentials (matching your `.env` file):

| Field    | Value                  |
| -------- | ---------------------- |
| System   | MySQL                  |
| Server   | `mysql-products-db`    |
| Username | `${MYSQL_USER}`        |
| Password | `${MYSQL_PASSWORD}`    |
| Database | `${MYSQL_DATABASE}`    |

## Unit Testing

Unit tests are written using Jest for the products service. To run the tests:

```bash
npm test products.service
```

Expected output:

```bash
Test Suites: 1 passed, 1 total
Tests:       9 passed, 9 total
Snapshots:   0 total
Time:        7.114 s
```

## Troubleshooting

### Application fails to start with configuration error

If you see an error like:

```
❌ 环境配置校验失败
缺少以下必需的环境变量:
  - MYSQL_USER
  - MYSQL_PASSWORD
```

**Solution**: 
1. Ensure `.env` file exists in the project root
2. Copy from template if missing: `cp .env.example .env`
3. Fill in **all** required variables (no defaults are provided)
4. Restart the application

### Database connection refused

**Solution**: 
1. Ensure Docker containers are running: `docker-compose ps`
2. Verify `MYSQL_HOST` in `.env`:
   - Use `localhost` when running the API locally
   - Use `mysql-products-db` when running the API in Docker
3. Check that `MYSQL_PORT` matches the port mapped in `docker-compose.yml`
4. Confirm the MySQL container is healthy: `docker inspect mysql-products-db | grep Health`

### Seed data not applied

If the `products` table is missing or empty:

**Solution**:
1. The `init/seed.sql` script only runs on **first container start** (when the volume is empty)
2. To re-apply seed data, reset the volume:
   ```bash
   docker-compose down -v
   docker-compose up -d
   ```

**Warning**: This will delete all existing database data.
