DROP DATABASE IF EXISTS pd_martha_garcia_cienaga;
CREATE DATABASE pd_martha_garcia_cienaga;
USE pd_martha_garcia_cienaga;


CREATE TABLE customers(
	customer_id  INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(50) NOT NULL,
    customer_address VARCHAR(100) NOT NULL,
    customer_phone_number VARCHAR(50) NOT NULL,
    customer_email VARCHAR(100) NOT NULL
);



CREATE TABLE bills(
	bill_id VARCHAR(20) NOT NULL PRIMARY KEY,
    platform_bill_used VARCHAR(20) NOT NULL,
    term_bill_date DATE NOT NULL,
    quantity_bill INT NOT NULL,
    quantity_bill_payment INT
);


CREATE TABLE transactions(
	transaction_id varchar(15) NOT NULL PRIMARY KEY,
    customer_id  INT,
    bill_id VARCHAR(20),
    transaction_type VARCHAR(30) NOT NULL,
    transaction_quantity INT NOT NULL,
    transaction_state ENUM('pendiente', 'fallida', 'completada') DEFAULT 'pendiente',
    transaction_date_time TIMESTAMP NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES customers (customer_id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
    
    FOREIGN KEY (bill_id) REFERENCES bills (bill_id) 
    ON DELETE SET NULL 
    ON UPDATE CASCADE

);


