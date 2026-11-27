# My Style Shop - Meesho Affiliate Product Website

This project contains:
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js + Express
- Database: MySQL
- Admin page to add/remove products
- Search and category filter
- Affiliate Buy Now links

## 1. Install what you need
Install Node.js (LTS), VS Code, and MySQL Server (or MySQL Community Server). Make sure Node.js and MySQL are installed.

## 2. Open project
Extract the ZIP. Open the extracted `Meesho_Affiliate_Shop` folder in VS Code.

## 3. Create database
Open MySQL Workbench, connect to your local MySQL server, open `db/schema.sql`, and run the entire file. It creates the database and products table with a sample product.

## 4. Configure server
Copy `.env.example` to a new file named `.env` in the project root. Fill in your MySQL password. Change ADMIN_KEY to a long private key (do not share it). Do not upload `.env` to GitHub.

Example:
```
DB_USER=root
DB_PASSWORD=your_mysql_password
ADMIN_KEY=use-a-long-random-secret-here
```

## 5. Install Node packages
In VS Code Terminal, ensure the terminal is in the project folder and run:
```
npm install
```

## 6. Start website
Run:
```
npm start
```
Then visit:
- Shop: http://localhost:3000
- Product admin: http://localhost:3000/admin.html

## 7. Add products
In Admin page, enter the ADMIN_KEY you set in `.env`. Fill product name, price, category, image URL, and affiliate link. Click Add Product. Product appears on the shop page.

### Product photo links
Use a publicly accessible image URL. If a website blocks image embedding, upload the product image to an image host that permits direct display and paste its direct image URL.

### Affiliate note
Only use links that are actually eligible affiliate/commission links under the affiliate program's rules. A normal product URL may not earn commission. Check the program terms and test your affiliate link. This website cannot guarantee commission tracking or earnings.

## Troubleshooting
- `ECONNREFUSED`: MySQL service may not be running.
- `Access denied`: Check MySQL username/password in `.env`.
- `Unknown database`: Run `db/schema.sql` in MySQL Workbench.
- Port in use: Change PORT in `.env`.
- `npm is not recognized`: Install Node.js LTS, then restart VS Code.
