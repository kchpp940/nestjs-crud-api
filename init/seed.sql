-- =============================================================================
-- 数据库初始化脚本
-- =============================================================================
-- 此脚本由 docker-compose.yml 挂载到 MySQL 容器的 /docker-entrypoint-initdb.d 目录
-- 仅在容器首次启动且数据卷为空时自动执行
-- 执行上下文为 .env 中 MYSQL_DATABASE 指定的数据库
-- 若修改此脚本后需重新生效，请执行: docker-compose down -v && docker-compose up -d
-- =============================================================================

CREATE TABLE IF NOT EXISTS products (
    product_id INT NOT NULL AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    price FLOAT(10,2) NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    PRIMARY KEY(product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO products (name, price, description) VALUES
    ('Red Pen', 2.23, 'lorem ipsum dolor sit amet'),
    ('Painting Brush', 10.9, 'some high quality painting brush'),
    ('Eraser', 1.23, 'lorem ipsum dolor sit amet erat, sed diam nonum nonummy ut labore et dolore magna aliquet'),
    ('Notebook', 5.50, 'a popular notebook among art students');