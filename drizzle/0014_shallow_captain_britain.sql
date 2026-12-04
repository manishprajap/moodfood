ALTER TABLE `cart_details` MODIFY COLUMN `cart_id` bigint unsigned NOT NULL;--> statement-breakpoint
ALTER TABLE `carts` MODIFY COLUMN `id` bigint unsigned AUTO_INCREMENT NOT NULL;--> statement-breakpoint
ALTER TABLE `carts` MODIFY COLUMN `user_id` bigint unsigned;