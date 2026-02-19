-- CreateTable
CREATE TABLE `PlaylistPlay` (
    `user_id` VARCHAR(191) NOT NULL,
    `playlist_id` VARCHAR(191) NOT NULL,
    `played_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `PlaylistPlay_user_id_played_at_idx`(`user_id`, `played_at`),
    PRIMARY KEY (`user_id`, `playlist_id`, `played_at`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `PlaylistPlay` ADD CONSTRAINT `PlaylistPlay_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PlaylistPlay` ADD CONSTRAINT `PlaylistPlay_playlist_id_fkey` FOREIGN KEY (`playlist_id`) REFERENCES `Playlist`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
