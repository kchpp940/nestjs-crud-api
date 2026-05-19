CREATE TABLE categories (
    category_id INT NOT NULL AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    PRIMARY KEY(category_id)
);

CREATE TABLE products (
    product_id INT NOT NULL AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    price FLOAT(10,2) NOT NULL,
    description TEXT,
    category_id INT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    PRIMARY KEY(product_id),
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE SET NULL
);

INSERT INTO categories (name, description) VALUES ('Writing Tools', ' Pens, pencils, markers and other writing instruments');
INSERT INTO categories (name, description) VALUES ('Art Supplies', 'Paint brushes, canvases, and other art materials');
INSERT INTO categories (name, description) VALUES ('Office Supplies', 'General office and stationery products');

INSERT INTO products (name, price, description, category_id) VALUES ('Red Pen', 2.23, 'lorem ipsum dolor sit amet', 1);
INSERT INTO products (name, price, description, category_id) VALUES ('Painting Brush', 10.9, 'some high quality painting brush', 2);
INSERT INTO products (name, price, description, category_id) VALUES ('Eraser', 1.23, 'lorem ipsum dolor sit amet erat, sed diam nonum nonummy ut labore et dolore magna aliquet', 1); 
INSERT INTO products (name, price, description, category_id) VALUES ('Notebook', 5.50, 'a popular notebook among art students', 3);