-- Edit Database Name

CREATE DATABASE IF NOT EXISTS `pixeltech web` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE `pixeltech web`;

-- Edit Feedback Fields

CREATE TABLE IF NOT EXISTS feedback (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  client_name VARCHAR(120) NOT NULL,
  project VARCHAR(160) NOT NULL,
  review TEXT NOT NULL,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  moderated_at DATETIME NULL,
  INDEX feedback_status_date (status, moderated_at, id)
);

-- Edit Client Message Fields

CREATE TABLE IF NOT EXISTS messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  client_name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  subject VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
