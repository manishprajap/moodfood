ALTER TABLE `customers` ADD `email` varchar(254);--> statement-breakpoint
ALTER TABLE `customers` ADD CONSTRAINT `customers_email_unique` UNIQUE(`email`);