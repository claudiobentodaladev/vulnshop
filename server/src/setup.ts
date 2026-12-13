import { createHash } from 'node:crypto';
import { db, q } from './db.js';
const md5 = (s: string) => createHash('md5').update(s).digest('hex');
for (const t of ['comments','order_items','orders','products','users']) await q(`DROP TABLE IF EXISTS ${t}`);
await q(`CREATE TABLE users(id INT AUTO_INCREMENT PRIMARY KEY,name VARCHAR(120),email VARCHAR(150) UNIQUE,password VARCHAR(255),role VARCHAR(20) DEFAULT 'customer',phone VARCHAR(30),address VARCHAR(255))`);
await q(`CREATE TABLE products(id INT AUTO_INCREMENT PRIMARY KEY,name VARCHAR(150),description TEXT,category VARCHAR(80),price DECIMAL(10,2),stock INT,image VARCHAR(255))`);
await q(`CREATE TABLE orders(id INT AUTO_INCREMENT PRIMARY KEY,user_id INT,total DECIMAL(10,2),status VARCHAR(20) DEFAULT 'pending',created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`);
await q(`CREATE TABLE order_items(id INT AUTO_INCREMENT PRIMARY KEY,order_id INT,product_id INT,quantity INT,unit_price DECIMAL(10,2))`);
await q(`CREATE TABLE comments(id INT AUTO_INCREMENT PRIMARY KEY,product_id INT,user_id INT,body TEXT)`);
const users = [['Admin','admin@vulnshop.local','admin123','admin'],['Store Manager','manager@vulnshop.local','manager2026','admin'],
 ['Mary Clark','mary@example.com','Maryclark@1'],['Peter Hall','peter@example.com','football10'],['Anna Smith','anna@example.com','password123'],['John Carter','john@example.com','123456']];
for (const [i,[n,e,p,r]] of users.entries())
  await q('INSERT INTO users(name,email,password,role,phone,address) VALUES(?,?,?,?,?,?)',[n,e,md5(p),r??'customer',`+1 555 010${i}`,`${10+i} Mock Street`]);
const items: [string,string,number,string][] = [['Smartphone','Electronics',299,'smartphone.svg'],['Wireless Mouse','Peripherals',19,'mouse.svg'],['Office Chair','Furniture',149,'chair.svg'],
 ['Webcam HD','Peripherals',45,'webcam.svg'],['Mechanical Keyboard','Peripherals',79,'keyboard.svg'],['Charger','Accessories',15,'charger.svg'],['Laptop Bag','Accessories',35,'bag.svg'],['Headphones','Audio',59,'headphones.svg']];
for (const [n,c,p,img] of items) await q('INSERT INTO products(name,description,category,price,stock,image) VALUES(?,?,?,?,25,?)',[n,`${n} for your daily setup.`,c,p,img]);
for (const u of [3,4,5,6]) {
  const o = await q('INSERT INTO orders(user_id,total,status) VALUES(?,?,?)',[u,u*19,'paid']);
  await q('INSERT INTO order_items(order_id,product_id,quantity,unit_price) VALUES(?,2,?,19)',[o.insertId,u]);
  await q('INSERT INTO comments(product_id,user_id,body) VALUES(?,?,?)',[u-2,u,'Works great, recommended.']);
}
console.log('Database ready'); await db.end();
