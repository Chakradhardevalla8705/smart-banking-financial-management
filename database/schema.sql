CREATE DATABASE IF NOT EXISTS smart_banking;
USE smart_banking;

CREATE TABLE IF NOT EXISTS transactions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  description VARCHAR(160) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  type VARCHAR(10) NOT NULL,
  category VARCHAR(60) NOT NULL,
  transaction_date DATE NOT NULL,
  merchant VARCHAR(120),
  fraud_score DOUBLE DEFAULT 0,
  fraud_flag BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS budgets (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  category VARCHAR(60) NOT NULL,
  monthly_limit DECIMAL(12,2) NOT NULL,
  month_value INT NOT NULL,
  year_value INT NOT NULL,
  UNIQUE KEY unique_category_month (category, month_value, year_value)
);

INSERT INTO transactions(description,amount,type,category,transaction_date,merchant,fraud_score,fraud_flag)
VALUES
('Grocery shopping',1850.00,'EXPENSE','Food',CURDATE(),'Fresh Mart',0.05,FALSE),
('Monthly salary',42000.00,'INCOME','Salary',CURDATE(),'Employer',0.02,FALSE),
('Online electronics purchase',24999.00,'EXPENSE','Shopping',CURDATE(),'Demo Store',0.82,TRUE);
