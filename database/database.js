//Loading .env
require('dotenv').config();

//loading the mysql library
const mysql = require('mysql2/promise');

// making data easier and faster access
const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});


//SQL tables

//members borrow, admins manage stock
const createUsersTable = `
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  college_id VARCHAR(9) NOT NULL UNIQUE,
  account_status ENUM('pending','approved','banned') NOT NULL DEFAULT 'pending',
  role          ENUM('member', 'admin') NOT NULL DEFAULT 'member',
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
)`;

const createSessionsTable = `
CREATE TABLE IF NOT EXISTS sessions (
  id          VARCHAR(64) PRIMARY KEY,
  user_id     INT NOT NULL,
  ip_address  VARCHAR(45) NOT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at  DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
)`;

//parts owned by the club
const createItemsTable = `
CREATE TABLE IF NOT EXISTS items (
  id                 INT AUTO_INCREMENT PRIMARY KEY,
  name               VARCHAR(100) NOT NULL,
  description        TEXT,
  price              DECIMAL(10, 2) NOT NULL DEFAULT 0,
  quantity_total     INT NOT NULL DEFAULT 0,
  quantity_available INT NOT NULL DEFAULT 0,
  created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (quantity_available >= 0),
  CHECK (quantity_available <= quantity_total)
)`;

// one row per borrowing, who, what, how many, and where it is in the process
const createLoansTable = `
CREATE TABLE IF NOT EXISTS loans (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  user_id             INT NOT NULL,
  item_id             INT NOT NULL,
  quantity            INT NOT NULL DEFAULT 1,
  status ENUM('pending','rejected','approved','expired','active','return_requested','returned') NOT NULL DEFAULT 'pending',
  due_date DATE NULL,
  borrowed_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  returned_at         DATETIME NULL,
  approved_by         INT NULL,
  return_confirmed_by INT NULL,
  CHECK (quantity > 0),
  approved_at DATETIME NULL,
  picked_up_at DATETIME NULL,
  handed_over_by INT NULL,
  FOREIGN KEY (user_id)             REFERENCES users(id),
  FOREIGN KEY (item_id)             REFERENCES items(id),
  FOREIGN KEY (approved_by)         REFERENCES users(id),
  FOREIGN KEY (return_confirmed_by) REFERENCES users(id),
  FOREIGN KEY (handed_over_by)      REFERENCES users(id)
)`;

// every signup / login / logout attempt
const createAuthLogsTable = `
CREATE TABLE IF NOT EXISTS auth_logs (
  id                 INT AUTO_INCREMENT PRIMARY KEY,
  user_id            INT NULL,
  username_attempted VARCHAR(255) NOT NULL,
  event              ENUM('signup', 'login', 'logout') NOT NULL,
  success            BOOLEAN NOT NULL,
  ip_address         VARCHAR(45) NOT NULL,
  created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
)`;

//exporting
module.exports = {db , createUsersTable, createSessionsTable, createItemsTable, createLoansTable, createAuthLogsTable};