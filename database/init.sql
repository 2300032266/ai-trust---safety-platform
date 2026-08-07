CREATE DATABASE IF NOT EXISTS userdb;
USE userdb;

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(32) NOT NULL,
  avatar VARCHAR(255),
  password VARCHAR(255) NOT NULL,
  brandOrDept VARCHAR(255),
  emailVerified BOOLEAN DEFAULT TRUE,
  createdAt DATETIME NOT NULL
);

INSERT INTO users (id, name, email, role, avatar, password, brandOrDept, emailVerified, createdAt) VALUES
  ('USR_101', 'Sarah Connor', 'sarah.c@trustmarket.io', 'ADMIN', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', '47beae68e3a601f0a5244931b7c4013f08a68d962b56f27d8ca66d9f425c15fb', 'Global Infrastructure Governance', TRUE, '2025-01-10 08:00:00'),
  ('USR_102', 'Alex Vance', 'alex.v@trustmarket.io', 'SAFETY_ANALYST', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', '47beae68e3a601f0a5244931b7c4013f08a68d962b56f27d8ca66d9f425c15fb', 'Fraud & Risk Detection Division', TRUE, '2025-02-01 10:00:00'),
  ('USR_103', 'Elena Rostova', 'elena@luxurystyle.store', 'SELLER', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', '47beae68e3a601f0a5244931b7c4013f08a68d962b56f27d8ca66d9f425c15fb', 'LuxuryStyle Store', TRUE, '2025-03-15 12:00:00');
