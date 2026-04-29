-- CREATE DATABASE
CREATE DATABASE IF NOT EXISTS `parcel_tracking` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */;
USE `parcel_tracking`;

-- USERS TABLE
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(100) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('admin','customer') NOT NULL DEFAULT 'customer',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- PARCELS TABLE
CREATE TABLE IF NOT EXISTS `parcels` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `tracking_no` VARCHAR(50) NOT NULL,
  `sender` VARCHAR(100) NOT NULL,
  `receiver` VARCHAR(100) NOT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'Pending',
  `delivery_date` DATE NOT NULL,
  `delivery_man` VARCHAR(100) NOT NULL,
  `delivery_phone` VARCHAR(20) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_tracking_no` (`tracking_no`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Insert default users (ignore duplicates if already exists)
INSERT IGNORE INTO `users` (`username`, `password`, `role`) VALUES
('admin', 'admin123', 'admin'),
('hridoy', '12345', 'customer');

-- Sample Parcels
INSERT IGNORE INTO `parcels` (`tracking_no`,`sender`,`receiver`,`status`,`delivery_date`,`delivery_man`,`delivery_phone`) VALUES
('TRK1001','Hasan','Rahim','In Transit','2025-08-25','Jamal','01710000001'),
('TRK1002','Sumon','Kamal','Pending','2025-08-28','Ripon','01710000002');
