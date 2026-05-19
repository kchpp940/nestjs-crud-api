## Table of contents

- [Description](#Description)
- [Explanation](#Explanation)
- [Installation](#Installation)
  - [Configuration](#1-Configuration)
  - [Database](#2-Database)
  - [Nest.js API](#3-Nest.js-API)
  - [OpenAPI Specification](#4-OpenAPI-Specification)
  - [Unit Testing](#5-Unit-Testing)

## Description

A [Nest.js](https://github.com/nestjs/nest) REST API demo project that is linked to a docker MySQL database. The API performs CRUD operations on a table named "products" in the database.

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

## Installation

To install this project and run it locally, please clone the project first, navigate to the root directory and run `npm i` to install the required packaged, and then follow the following instructions:

### 1) Configuration

Create a `.env` file in the root directory with the following environment variables:

```
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=admin
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=products_db
MYSQL_ROOT_PASSWORD=your_root_password
API_PORT=3000
```

**Environment Variables Reference:**

| Variable | Description | Required |
| -------- | ----------- | -------- |
| `MYSQL_HOST` | Database host address. Use `localhost` for local Docker setup, or the service name `mysql-products-db` when running API in Docker | ✅ |
| `MYSQL_PORT` | MySQL port. Maps to host port in Docker, connects to container port 3306 | ✅ |
| `MYSQL_USER` | MySQL username for the application | ✅ |
| `MYSQL_PASSWORD` | MySQL password for the application user | ✅ |
| `MYSQL_DATABASE` | Database name to use | ✅ |
| `MYSQL_ROOT_PASSWORD` | MySQL root password (for Docker container initialization) | ✅ |
| `API_PORT` | Port on which the Nest.js API will run | ✅ |

**IMPORTANT:** The application will fail to start with a clear error message if any of the required `MYSQL_*` variables are missing.

### 2) Start Database (Docker)

The database has one table called `products` and has the following structure:

| Column Name | Data Type    |
| ----------- | ------------ |
| product_id  | INT          |
| name        | VARCHAR(255) |
| price       | FLOAT(10,2)  |
| description | TEXT         |
| created_at  | DATETIME     |
| updated_at  | DATETIME     |

**Start the database container:**

```bash
$ docker-compose up -d
```

This starts:
- MySQL container with port mapping `${MYSQL_PORT}:3306` (host port from .env → container port 3306)
- Adminer GUI at http://localhost:8080/

**Access database via Adminer:**

| Field    | Value             |
| -------- | ----------------- |
| Server   | mysql-products-db |
| Username | `${MYSQL_USER}`   |
| Password | `${MYSQL_PASSWORD}`|
| Database | `${MYSQL_DATABASE}`|

**Stop the database:**

```bash
$ docker-compose down
```

To stop and remove the volume (reset database):

```bash
$ docker-compose down -v
```

### 3) Nest.js API

**Start the API locally:**

Make sure the database container is running first, then:

```bash
$ npm run start
```

Or with auto-reload for development:

```bash
$ npm run start:dev
```

The application will be running on `http://localhost:${API_PORT}`.

**Troubleshooting:**

- If you see `Missing required MySQL environment variables` error, check your `.env` file has all required `MYSQL_*` variables set
- If connection fails, verify `MYSQL_HOST=localhost` (for local API + Docker DB setup) and `MYSQL_PORT` matches the host port in docker-compose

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

### 4) OpenAPI Specification

This project is configured with Swagger for OpenAPI Specification. To check the Swagger UI of this application, go to:

```
 http://localhost:API_PORT/api/
```

### 5) Unit Testing

As specified in the challenge's pdf file, the unit tests were written using jest for the `products.service.ts`. To run the tests, use the following command:

```bash
$ npm test products.service
```

The output should be as follows:

```bash
Test Suites: 1 passed, 1 total
Tests:       9 passed, 9 total
Snapshots:   0 total
Time:        7.114 s
```
