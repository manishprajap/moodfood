ALTER TABLE `customers` ADD `address` text;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `site_sections` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`section_key` varchar(40) NOT NULL,
	`language` varchar(2) DEFAULT 'en' NOT NULL,
	`content` json NOT NULL,
	`active` boolean DEFAULT true NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `site_sections_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_section_language` UNIQUE(`section_key`,`language`)
);
