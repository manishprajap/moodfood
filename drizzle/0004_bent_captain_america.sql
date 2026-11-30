CREATE TABLE `customer_addresses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`customer_id` int NOT NULL,
	`label` varchar(50) DEFAULT 'Home' NOT NULL,
	`address_line_1` varchar(200) NOT NULL,
	`address_line_2` varchar(200),
	`city_id` int NOT NULL,
	`state_id` int NOT NULL,
	`country_id` int NOT NULL,
	`postal_code` varchar(12) NOT NULL,
	`is_default` boolean DEFAULT false NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `customer_addresses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `customer_addresses` ADD CONSTRAINT `customer_addresses_customer_id_customers_id_fk` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX `customer_addresses_customer_idx` ON `customer_addresses` (`customer_id`);
--> statement-breakpoint
CREATE INDEX `customer_addresses_default_idx` ON `customer_addresses` (`customer_id`,`is_default`);
