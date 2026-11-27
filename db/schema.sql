CREATE DATABASE IF NOT EXISTS affiliate_shop
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE affiliate_shop;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  category VARCHAR(100) NOT NULL DEFAULT 'Other',
  image_url TEXT,
  affiliate_url TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Optional starter product (replace these values with your own affiliate product)
INSERT INTO products (name, description, price, category, image_url, affiliate_url)
SELECT 'Sample Product', 'Replace this sample with your own product.', 299.00, 'Other',
       'https://placehold.co/600x600?text=Product+Photo',
       'https://www.meesho.com/'
WHERE NOT EXISTS (SELECT 1 FROM products);
