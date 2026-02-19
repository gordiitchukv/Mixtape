-- DropForeignKey
ALTER TABLE `Playlist` DROP FOREIGN KEY `Playlist_author_id_fkey`;

-- DropForeignKey
ALTER TABLE `PlaylistGenre` DROP FOREIGN KEY `PlaylistGenre_genre_id_fkey`;

-- DropForeignKey
ALTER TABLE `PlaylistGenre` DROP FOREIGN KEY `PlaylistGenre_playlist_id_fkey`;

-- DropForeignKey
ALTER TABLE `PlaylistLike` DROP FOREIGN KEY `PlaylistLike_playlist_id_fkey`;

-- DropForeignKey
ALTER TABLE `PlaylistLike` DROP FOREIGN KEY `PlaylistLike_user_id_fkey`;

-- DropForeignKey
ALTER TABLE `TrackInPlaylist` DROP FOREIGN KEY `TrackInPlaylist_playlist_id_fkey`;

-- DropForeignKey
ALTER TABLE `TrackInPlaylist` DROP FOREIGN KEY `TrackInPlaylist_track_id_fkey`;

-- AddForeignKey
ALTER TABLE `Playlist` ADD CONSTRAINT `Playlist_author_id_fkey` FOREIGN KEY (`author_id`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PlaylistGenre` ADD CONSTRAINT `PlaylistGenre_playlist_id_fkey` FOREIGN KEY (`playlist_id`) REFERENCES `Playlist`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PlaylistGenre` ADD CONSTRAINT `PlaylistGenre_genre_id_fkey` FOREIGN KEY (`genre_id`) REFERENCES `Genre`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TrackInPlaylist` ADD CONSTRAINT `TrackInPlaylist_playlist_id_fkey` FOREIGN KEY (`playlist_id`) REFERENCES `Playlist`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TrackInPlaylist` ADD CONSTRAINT `TrackInPlaylist_track_id_fkey` FOREIGN KEY (`track_id`) REFERENCES `Track`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PlaylistLike` ADD CONSTRAINT `PlaylistLike_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PlaylistLike` ADD CONSTRAINT `PlaylistLike_playlist_id_fkey` FOREIGN KEY (`playlist_id`) REFERENCES `Playlist`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
