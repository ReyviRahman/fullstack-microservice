-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: auth-db
-- Generation Time: Jan 23, 2026 at 02:48 PM
-- Server version: 8.0.45
-- PHP Version: 8.3.26

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `auth_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint NOT NULL,
  `username` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `status` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `name`, `email`, `password`, `status`, `created_at`) VALUES
(2, 'reyvirahman', 'Reyvi Rahman', 'reyviaa@example.com', '$2b$10$OHHUU9HDWzGicz6Pu/kEDe00.m7VyeX5H6Kuzor5TgelqGs9UFuU2', 1, '2026-01-23 04:24:03'),
(3, 'admin', 'admin', 'admin@gmail.com', '$2b$10$Ydq/xycgheZYmJQK1UeJbO/6sTc1Ol34lY20nwY7ZvFEmzMKVq4Je', 1, '2026-01-23 08:35:32'),
(14, 'tex', 'ngetex', 'tex@gmail.com', '$2b$10$wBrTXhXgwdgXKE/qj1c0vuB0AFHrmcTtgFXvhYUqDdexD622pFqG6', 1, '2026-01-23 10:51:49'),
(15, 'asdasdasd', 'user1', 'investor@gmail.com', '$2b$10$.qtUp49U.ihELCOZhb9PPusd94k9/UMXSKcB0pq0gNHoAsLNOoHwm', 0, '2026-01-23 12:16:03'),
(35, 'pembeli', 'pembeli', 'pembeli@gmail.com', '$2b$10$/YIzhdg1Fk6v93iqT36ATODAIxzz3a9RoM2vD5hJcBc/PqZxS8vK.', 1, '2026-01-23 13:14:11');

-- --------------------------------------------------------

--
-- Table structure for table `users_role`
--

CREATE TABLE `users_role` (
  `id` bigint NOT NULL,
  `user_id` bigint NOT NULL,
  `role` enum('ADMIN','PEMBELI') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users_role`
--

INSERT INTO `users_role` (`id`, `user_id`, `role`) VALUES
(1, 2, 'ADMIN'),
(2, 3, 'ADMIN'),
(4, 14, 'PEMBELI'),
(5, 15, 'ADMIN'),
(7, 35, 'PEMBELI');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `users_role`
--
ALTER TABLE `users_role`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT for table `users_role`
--
ALTER TABLE `users_role`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `users_role`
--
ALTER TABLE `users_role`
  ADD CONSTRAINT `users_role_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
