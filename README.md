## Table of contents

- [Description](#Description)
- [Explanation](#Explanation)
- [Database Schema](#Database-Schema)
- [Database Migration Strategy](#Database-Migration-Strategy)
- [Installation](#Installation)
  - [Configuration](#1-Configuration)
  - [Database Setup — Two Paths](#2-Database-Setup--Two-Paths)
  - [Migration Workflow](#3-Migration-Workflow)
  - [Nest.js API](#4-Nestjs-API)
  - [OpenAPI Specification](#5-OpenAPI-Specification)
  - [Unit Testing](#6-Unit-Testing)

## Description

A [Nest.js](https://github.com/nestjs/nest) REST API demo project that is linked to a docker MySQL database. The API performs CRUD operations on products and categories tables in the database.

## Explanation

As requested in the challenge's pdf, this section contains an explanation of why the tools used in this project were picked.

- **Nest.js as the Node.js Framework** <br/>
  By taking a look at the requirements, Nest.js was the framework that comes with most of the required features. It is a Node.js framework that uses Express.js under the hood and is highly opinionated framework, which enforces an MVC architecture making it less prone to errors, it uses TypeScript as its primary language, and Nest.js CLI comes with a default testing environment which is configured with Jest. <br/>
  Comparing this with the other popular frameworks, such as Express.js, Nest.js wins in the case since Express is a very unopinionated framework that uses JavaScript and using it with TypeScript would require extra time and effort.

- **MySQL as the Database** <br/>
  Since there was a choice between MySQL and PostgreSQL in the requirements and both of them are relational databases, I picked MySQL. Both of the aforementioned databases would be a good fit for this project. PostgreSQL is more feasible if the project is going to scale with complex queries, a variety of data types, and analytical processing. However for a smaller project that does not need feature-rich database queries, MySQL is faster, and more widely used, that is why I picked it.

- **TypeORM as the ORM Library** <br/>
  TypeORM is built for TypeScript and is recommended when using TypeScript in a project. On the other hand, using Sequelize with TypeScript requires extra packages. In my opinion, this makes TypeORM more suitable for using it with Nest.js.

- **class-validator as the Validation Package** <br/>
  In the [Nest.js documentation](https://docs.nestjs.com/techniques/validation), it is recommended to use the `class-validator` package because Nest.js's `ValidationPipe` already makes use of it. After further reading, I found that this package already has all the validation that I need in this project and decided to use it.

## Database Schema

### categories Table

| Column Name   | Data Type    | Constraints              | Description                  |
| ------------- | ------------ | ------------------------ | ---------------------------- |
| category_id   | INT          | PRIMARY KEY, AUTO_INCREMENT | Unique category identifier |
| name          | VARCHAR(255) | NOT NULL, UNIQUE         | Category name                |
| description   | TEXT         | NULLABLE                 | Category description         |
| created_at    | DATETIME     | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Record creation time |
| updated_at    | DATETIME     | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Record last update time |

### products Table

| Column Name   | Data Type    | Constraints              | Description                  |
| ------------- | ------------ | ------------------------ | ---------------------------- |
| product_id    | INT          | PRIMARY KEY, AUTO_INCREMENT | Unique product identifier  |
| name          | VARCHAR(255) | NOT NULL                 | Product name                 |
| price         | DECIMAL(10,2)| NOT NULL                 | Product price (fixed precision) |
| description   | TEXT         | NULLABLE                 | Product description          |
| category_id   | INT          | NULLABLE, FOREIGN KEY    | References categories.category_id |
| created_at    | DATETIME     | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Record creation time |
| updated_at    | DATETIME     | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Record last update time |

### Relationships

- One-to-Many: One category can have many products
- Foreign Key: `products.category_id` -> `categories.category_id` (ON DELETE SET NULL)

## Database Migration Strategy

This project uses a **two-path approach** for database management with clear boundaries:

### Path 1: Empty Database Initialization

- **Tool**: `init/init-schema.sql`
- **Purpose**: Create the complete initial schema for brand new databases
- **When to use**: Setting up a new development environment, fresh Docker volume, or new production database
- **How it runs**: Automatically executed by Docker's `docker-entrypoint-initdb.d` mechanism on first container start
- **Do NOT run migrations after this**: The SQL script already creates the complete schema

### Path 2: Existing Database Upgrade

- **Tool**: TypeORM migrations in `src/migrations/`
- **Purpose**: Apply schema changes to databases that already exist
- **When to use**: Upgrading a database that was previously managed by `synchronize: true` or an older version of the schema
- **Idempotent**: All migrations check for existing tables/columns before making changes

### Key Principle

> **Never run migrations on a fresh database initialized with init-schema.sql.**
> **Never use init-schema.sql on an existing database that already has data.**

The migration system provides:

1. **Version-controlled schema changes** - All schema changes are tracked in code
2. **Reproducible deployments** - Same migrations run in all environments
3. **Safe upgrades** - Migrations are idempotent and can be run on existing databases
4. **Rollback capability** - Migrations can be reverted if needed

> **Important**: `synchronize` is **not the recommended path** and should only be used for quick prototyping in throwaway environments. All production and most development workflows should use the two-path approach above.

### Configuration Options

The database behavior is controlled via environment variables:

| Variable               | Value   | Behavior                                  |
| ---------------------- | ------- | ----------------------------------------- |
| `TYPEORM_USE_SYNCHRONIZE` | `false` (default) | **Recommended**: Use migrations, runs them automatically on app startup |
| `TYPEORM_USE_SYNCHRONIZE` | `true`  | Use synchronize (auto-create tables from entities). Disables migrations. |

## Installation

To install this project and run it locally, please clone the project first, navigate to the root directory and run `npm i` to install the required packages, and then follow the following instructions:

### 1) Configuration

Create a `.env` file in the root directory by copying from `.env.example`:

```bash
cp .env.example .env
```

Edit the `.env` file and provide values for the following keys:

```
MYSQL_ROOT_PASSWORD=your_root_password
MYSQL_USER=your_username
MYSQL_PASSWORD=your_password
MYSQL_PORT=3306
MYSQL_HOST=localhost
MYSQL_DATABASE=products_db
API_PORT=3000
NODE_ENV=development
TYPEORM_USE_SYNCHRONIZE=false
```

---

### 2) Database Setup — Two Paths

Choose **ONE** of the following paths based on your situation.

#### Path A: New Database (Empty)

Use this path if you are setting up a brand new database for the first time.

##### Option 1: Using Docker (Recommended)

1. Start Docker Compose:

```bash
docker-compose up -d
```

This will:
- Start MySQL container with an empty volume
- **Automatically execute `init/init-schema.sql`** (runs once when the volume is first created)
- Start Adminer at http://localhost:8080/

2. Start the application:

```bash
npm run start:dev
```

That's it! The database is ready with the complete schema.

> **Important**: Do NOT run `migration:run` after Docker initialization. The SQL script already created all tables.

##### Option 2: Without Docker (Local MySQL)

If you have a local MySQL server running:

1. Create an empty database:

```sql
CREATE DATABASE products_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. Execute the init schema:

```bash
mysql -h localhost -u your_user -p products_db < init/init-schema.sql
```

3. Start the application:

```bash
npm run start:dev
```

> **Note**: The `init-schema.sql` script includes a migration baseline, so future migrations can be applied normally.

**To reset the Docker database** (warning: all data will be lost):

```bash
docker-compose down
docker volume rm nestjs-crud-api_mysql_products_volume
docker-compose up -d
```

---

#### Path B: Upgrade Existing Database

Use this path if you have an existing database that was previously using `synchronize: true` or an older version of the schema.

1. **Backup your database first**

```bash
mysqldump -h localhost -u your_user -p your_database > backup.sql
```

2. Ensure `TYPEORM_USE_SYNCHRONIZE=false` in `.env`

3. Run the upgrade migrations:

```bash
npm run db:upgrade
```

The migration `1716200000000-UpgradeFromSynchronize` will automatically:
- Detect which tables already exist
- Create `categories` table if it doesn't exist
- Modify `price` column from FLOAT to DECIMAL(10,2) if needed
- Make `description` column nullable if it isn't already
- Add `category_id` column and foreign key if they don't exist
- Add `created_at` and `updated_at` columns with default values if they don't exist
- Create foreign key constraint if it doesn't exist

4. Start the application:

```bash
npm run start:dev
```

---

### 3) Migration Workflow

This section is for developers making schema changes to the project.

#### Creating a New Migration (Schema Changes)

When you modify entity classes and need to propagate the change to existing databases:

```bash
npm run migration:generate -- src/migrations/DescribeYourChange
```

Example:
```bash
npm run migration:generate -- src/migrations/AddProductSkuColumn
```

This will:
1. Build the project
2. Compare entity definitions with current database schema
3. Generate a new migration file with the necessary changes

> **Important**: After generating a migration, always review and test it before committing.

#### Creating a Manual Migration

For data migrations or complex changes that cannot be auto-generated:

```bash
npm run migration:create -- src/migrations/YourMigrationName
```

Edit the generated file to implement your `up` and `down` methods. Make sure the `up` method is idempotent (checks for existence before creating/modifying).

#### Applying Migrations

```bash
npm run migration:run
```

This executes all pending migrations in order. Migrations are also run automatically on app startup when `TYPEORM_USE_SYNCHRONIZE=false`.

#### Reverting Migrations

```bash
npm run migration:revert
```

This reverts the last executed migration.

#### Checking Migration Status

```bash
npm run migration:show
```

Shows which migrations have been run and which are pending.

### 4) Nest.js API

To start the application with the server listening for HTTP requests on the specified port in the `main.ts` file, _which in this application is port 3000_, run the following command in the terminal:

```bash
$ npm run start
```

Or to automatically watch for changes:

```bash
$ npm run start:dev
```

The application now should be running on the port specified in the `.env` file with the key `API_PORT`.

The available API endpoints are as follows:

- Get all products

```
 [GET]: http://localhost:API_PORT/products
```

- Get one product by id. If id doesn't exist, throws an error.

```
 [GET]: http://localhost:API_PORT/products/:id
```

- Create a product. Must provide the product in the body as follows:

```
{ name*	string
  price*	number
  description*	string
}
```

```
 [POST]: http://localhost:API_PORT/products
```

- Update a product by id. If id doesn't exist, throws an error. Can provide any field _(name, price, or description)_ to be updated.

```
 [PATCH]: http://localhost:API_PORT/products/:id
```

- Delete a product by id. If id doesn't exist, throws an error.

```
 [DELETE]: http://localhost:API_PORT/products/:id
```

### 5) OpenAPI Specification

This project is configured with Swagger for OpenAPI Specification. To check the Swagger UI of this application, go to:

```
 http://localhost:API_PORT/api/
```

### 6) Unit Testing

As specified in the challenge's pdf file, the unit tests were written using jest for the `products.service.ts`. To run the tests, use the following command:

```bash
$ npm test products.service
```

The output should be as follows:

```bash
Test Suites: 1 passed, 1 total
Tests:       9 passed, 9 total
Snapshots:   0 total
Time:        7.144 s
```
