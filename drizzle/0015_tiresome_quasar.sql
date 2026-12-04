ALTER TABLE `customer_addresses` MODIFY COLUMN `city_id` int;--> statement-breakpoint
ALTER TABLE `customer_addresses` MODIFY COLUMN `state_id` int;--> statement-breakpoint
ALTER TABLE `customer_addresses` MODIFY COLUMN `country_id` int;--> statement-breakpoint
ALTER TABLE `customer_addresses` MODIFY COLUMN `postal_code` varchar(12);