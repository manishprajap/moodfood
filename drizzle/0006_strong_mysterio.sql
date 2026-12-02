CREATE TABLE `otp_challenges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`phone` varchar(16) NOT NULL,
	`otp_hash` varchar(64) NOT NULL,
	`expires_at` datetime NOT NULL,
	`attempts` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `otp_challenges_id` PRIMARY KEY(`id`),
	CONSTRAINT `otp_challenges_phone_unique` UNIQUE(`phone`)
);
--> statement-breakpoint
CREATE INDEX `otp_challenges_expires_idx` ON `otp_challenges` (`expires_at`);