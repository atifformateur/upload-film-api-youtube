-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Hôte : localhost:3306
-- Généré le : mer. 04 fév. 2026 à 10:13
-- Version du serveur : 8.4.3
-- Version de PHP : 8.3.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `api_youtube`
--

-- --------------------------------------------------------

--
-- Structure de la table `video`
--

CREATE TABLE `video` (
  `id` int NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci COMMENT 'Description de la vidéo',
  `video_path` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Chemin du fichier vidéo sur le serveur',
  `srt_path` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Chemin du fichier SRT (sous-titres), optionnel',
  `poster_path` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Chemin de l''image poster (miniature)',
  `youtube_video_id` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'ID de la vidéo sur YouTube',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `video`
--

INSERT INTO `video` (`id`, `title`, `description`, `video_path`, `srt_path`, `poster_path`, `youtube_video_id`, `created_at`, `updated_at`) VALUES
(8, 'titre test full info', 'descriptif qui tue', 'videos/1770121018916-9avumm.mp4', 'srt/1770121018927-0jozuk.srt', 'images/1770121018927-ldfh2b.png', 'Ywn7gGs-84Y', '2026-02-03 13:16:59', '2026-02-03 13:17:01'),
(9, 'toto', 'toto', 'videos/1770131514919-ej7vwq.mp4', 'srt/1770131514928-cpv3nv.srt', 'images/1770131514929-a6ahid.png', 'AEqTw76kYd4', '2026-02-03 16:11:54', '2026-02-03 16:11:59'),
(10, 'titi titre', 'titi description', 'videos/1770193602821-06rr3q.mp4', 'srt/1770193602839-szdzd4.srt', 'images/1770193602839-0l2vkl.png', NULL, '2026-02-04 09:26:42', '2026-02-04 09:26:42'),
(11, 'titi titre', 'titi description', 'videos/1770194059411-n2m3c2.mp4', 'srt/1770194059423-1qi8kv.srt', 'images/1770194059424-ua3hiw.png', 'UIhvUM5E_mo', '2026-02-04 09:34:19', '2026-02-04 09:34:24');

-- --------------------------------------------------------

--
-- Structure de la table `video_illustration`
--

CREATE TABLE `video_illustration` (
  `id` int NOT NULL,
  `video_id` int NOT NULL,
  `image_path` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Chemin de l''image sur le serveur',
  `position` tinyint NOT NULL COMMENT 'Ordre de l''image (1, 2 ou 3)',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `video_illustration`
--

INSERT INTO `video_illustration` (`id`, `video_id`, `image_path`, `position`, `created_at`) VALUES
(22, 8, 'images/1770121018930-xpg3fc.png', 1, '2026-02-03 13:17:01'),
(23, 8, 'images/1770121018936-3bc04c.png', 2, '2026-02-03 13:17:01'),
(24, 8, 'images/1770121018947-9wevxf.png', 3, '2026-02-03 13:17:01'),
(25, 9, 'images/1770131514932-de7n4g.png', 1, '2026-02-03 16:11:59'),
(26, 9, 'images/1770131514936-tc9l4p.png', 2, '2026-02-03 16:11:59'),
(27, 9, 'images/1770131514938-9b028q.png', 3, '2026-02-03 16:11:59'),
(28, 10, 'images/1770193602842-p7g4c4.png', 1, '2026-02-04 09:26:43'),
(29, 10, 'images/1770193602850-693ecj.png', 2, '2026-02-04 09:26:43'),
(30, 10, 'images/1770193602858-ri066u.png', 3, '2026-02-04 09:26:43'),
(31, 11, 'images/1770194059425-61mvig.png', 1, '2026-02-04 09:34:24'),
(32, 11, 'images/1770194059429-zn8ojt.png', 2, '2026-02-04 09:34:24'),
(33, 11, 'images/1770194059431-qj0rny.png', 3, '2026-02-04 09:34:24');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `video`
--
ALTER TABLE `video`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `video_illustration`
--
ALTER TABLE `video_illustration`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_video_position` (`video_id`,`position`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `video`
--
ALTER TABLE `video`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT pour la table `video_illustration`
--
ALTER TABLE `video_illustration`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `video_illustration`
--
ALTER TABLE `video_illustration`
  ADD CONSTRAINT `video_illustration_ibfk_1` FOREIGN KEY (`video_id`) REFERENCES `video` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
