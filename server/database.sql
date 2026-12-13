CREATE DATABASE IF NOT EXISTS vulnshop;
CREATE USER IF NOT EXISTS 'vulnshop'@'localhost' IDENTIFIED BY 'vulnshop';
CREATE USER IF NOT EXISTS 'vulnshop'@'127.0.0.1' IDENTIFIED BY 'vulnshop';
GRANT ALL ON vulnshop.* TO 'vulnshop'@'localhost';
GRANT ALL ON vulnshop.* TO 'vulnshop'@'127.0.0.1';
