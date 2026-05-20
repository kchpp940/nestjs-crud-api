## Table of contents

- [Description](#Description)
- [Explanation](#Explanation)
- [Installation](#Installation)
  - [Configuration](#1-Configuration)
  - [Database](#2-Database)
  - [Nest.js API](#3-Nest.js-API)
  - [OpenAPI Specification](#4-OpenAPI-Specification)
  - [Unit Testing](#5-Unit-Testing)
  - [Health Check](#6-Health-Check)
- [Docker Deployment](#Docker-Deployment)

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

Create a .env file in the root diectory, add the following keys, and provide values of your choice to the keys without values:

```
MYSQL_ROOT_PASSWORD
MYSQL_USER
MYSQL_PASSWORD
MYSQL_PORT
API_PORT
MYSQL_HOST=localhost
MYSQL_DATABASE=products_db
```

These keys will be used throughout the project for the database connection. Since the database runs in a docker container in this project, `MYSQL_HOST` value would be equal to `localhost`, and `MYSQL_DATABASE` is the name of the database that the project will use. The key `API_PORT` is the port on which the API will run.

### 2) Database

The database has one table called `products` and has the following structure:

| Column Name | Data Type    |
| ----------- | ------------ |
| product_id  | INT          |
| name        | VARCHAR(255) |
| price       | FLOAT(10,2)  |
| description | TEXT         |
| created_at  | DATETIME     |
| updated_at  | DATETIME     |

The first step is running the database docker container and seeding the database. Open the the terminal and run the following commands:

Create a local volume for the container

```bash
$ docker volume create --name mysql_products_volume -d local
```

Run the database container in the background

```bash
 $ docker-compose up -d
```

After running these commands, the database container will be up and running in docker in the background. The [docker-compose.yml](https://github.com/maryamaljanabi/demo-project/blob/master/docker-compose.yml) file configures Adminer client to interact with the database. To access the seeded database through Adminer GUI, go to:
http://localhost:8080/

And fill the following fields based on the values specified in the .env file for each key name (except the Server field).

| Field    | .ENV Value        |
| -------- | ----------------- |
| Server   | mysql-products-db |
| Username | MYSQL_USER        |
| Password | MYSQL_PASSWORD    |
| Database | MYSQL_DATABASE    |

### 3) Nest.js API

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
Time:        7.1 s
```

### 6) Health Check

本项目提供统一的健康检查接口，用于监控服务运行状态。

#### 健康检查接口

```
 [GET]: http://localhost:API_PORT/health
```

#### 检查项说明

| 检查项 | 说明 | 状态值 |
| ------ | ---- | ------ |
| `api` | API 服务运行状态 | `up` / `down` |
| `database` | MySQL 数据库连接状态 | `up` / `down` |
| `config` | 必要环境变量配置检查 | `up` / `down` |

#### 响应示例

**正常响应 (HTTP 200):**

```json
{
  "status": "ok",
  "info": {
    "api": { "status": "up", "timestamp": "2024-01-01T00:00:00.000Z" },
    "database": { "status": "up" },
    "config": { "status": "up", "requiredEnvVars": 6 }
  },
  "error": {},
  "details": {
    "api": { "status": "up", "timestamp": "2024-01-01T00:00:00.000Z" },
    "database": { "status": "up" },
    "config": { "status": "up", "requiredEnvVars": 6 }
  }
}
```

**异常响应 (HTTP 503):**

```json
{
  "status": "error",
  "info": {
    "api": { "status": "up" }
  },
  "error": {
    "database": { "status": "down", "message": "connection refused" }
  },
  "details": {
    "api": { "status": "up" },
    "database": { "status": "down", "message": "connection refused" }
  }
}
```

#### 判断 Unhealthy 状态

**本地环境验证：**

```bash
# 全部正常 (HTTP 200)
$ curl -s http://localhost:3000/health | jq '.status'
"ok"

# 数据库不可用 (HTTP 503)
$ curl -s -w "\nHTTP_CODE:%{http_code}\n" http://localhost:3000/health
{
  "status": "error",
  "error": {
    "database": { "status": "down", "message": "connection refused" }
  }
}
HTTP_CODE:503

# 配置缺失 (HTTP 503)
$ curl -s http://localhost:3000/health | jq '.error.config.message'
"Missing environment variables: MYSQL_PORT, API_PORT"
```

**容器环境验证：**

```bash
# 查看容器健康状态
$ docker-compose ps
NAME                 IMAGE               COMMAND                  SERVICE             CREATED             STATUS                   PORTS
api                  nestjs-api          "docker-entrypoint.s…"   api                 2 minutes ago       Up 2 minutes (healthy)   0.0.0.0:3000->3000/tcp

# 检查健康状态字段
$ docker inspect nestjs-crud-api_api_1 --format '{{.State.Health.Status}}'
healthy

# 查看健康检查日志
$ docker inspect nestjs-crud-api_api_1 --format '{{range .State.Health.Log}}{{.ExitCode}}: {{.Output}}{{end}}'

# 不健康时手动触发检查
$ docker exec nestjs-crud-api_api_1 curl -f http://localhost:3000/health > /dev/null && echo "HEALTHY" || echo "UNHEALTHY"
```

**健康状态判定规则：**

| 条件 | HTTP 状态码 | `status` 字段 | 容器健康状态 |
| ---- | ----------- | ------------- | ------------ |
| 所有检查项通过 | 200 | `ok` | `healthy` |
| 任意检查项失败 | 503 | `error` | `unhealthy` |
| 接口无响应 | 超时 | - | `unhealthy` |

#### 运维使用场景

- **Kubernetes liveness/readiness probe:** 使用 `/health` 端点作为健康检查探针
- **Docker Compose healthcheck:** 已在 `docker-compose.yml` 中配置，依赖 `/health` 返回 200
- **CI/CD 流水线:** 部署后验证 `curl -f http://api/health` 返回 0 退出码
- **监控告警:** 接入 Prometheus/Grafana 等监控系统，告警规则为 HTTP 503 或接口超时

## Docker Deployment

使用 Docker Compose 一键部署完整服务栈。

### 前置条件

- Docker >= 20.10
- Docker Compose >= 2.0

### 部署步骤

1. 确保 `.env` 文件已正确配置
2. （可选）静态校验 Docker Compose 配置：

```bash
$ npm run validate:docker
```

校验内容包括：
- API 服务及 healthcheck 配置存在
- healthcheck 使用 `curl -f` 命令和 `/health` 路径
- healthcheck 正确引用 `${API_PORT}` 变量
- API 依赖 MySQL `service_healthy` 状态
- MySQL 服务配置了 `mysqladmin ping` 健康检查
- Adminer 依赖 MySQL 健康状态
- API 服务环境变量 `MYSQL_HOST` 指向服务名

校验输出示例：
```
=== Docker Compose 配置静态校验 ===

✓ PASS  API 服务存在
✓ PASS  API 健康检查配置存在
✓ PASS  健康检查使用 curl 命令
✓ PASS  健康检查使用 /health 路径
✓ PASS  健康检查使用 ${API_PORT} 变量
✓ PASS  API 依赖 MySQL 健康检查
✓ PASS  MySQL 服务配置了 healthcheck
✓ PASS  MySQL healthcheck 使用 mysqladmin ping
✓ PASS  Adminer 依赖 MySQL 健康
✓ PASS  API 服务配置了环境变量

总计: 10/10 通过

✅ 所有检查通过！
```

3. 启动所有服务：

```bash
$ docker-compose up -d --build
```

4. 查看服务状态：

```bash
$ docker-compose ps
```

5. 查看健康检查状态：

```bash
$ docker inspect <container-name> --format='{{.State.Health.Status}}'
```

6. 停止服务：

```bash
$ docker-compose down
```

### 服务依赖关系

```
api (Nest.js)
    └── depends_on: mysql-products-db (healthy)
adminer
    └── depends_on: mysql-products-db (healthy)
```

- MySQL 容器启动后，需等待 healthcheck 通过（约 30 秒）
- API 容器仅在 MySQL 健康检查通过后才会启动
- API 容器启动后自动执行自身的健康检查
