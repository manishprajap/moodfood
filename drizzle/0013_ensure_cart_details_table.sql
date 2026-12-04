CREATE TABLE IF NOT EXISTS `cart_details` (
  `id` int NOT NULL AUTO_INCREMENT,
  `cart_id` bigint unsigned NOT NULL,
  `product_id` int NOT NULL,
  `quantity` int unsigned NOT NULL DEFAULT 1,
  `unit_price` decimal(12,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT (now()),
  `updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `cart_details_id` PRIMARY KEY (`id`),
  CONSTRAINT `cart_details_cart_product_unique` UNIQUE (`cart_id`, `product_id`),
  INDEX `cart_details_cart_idx` (`cart_id`),
  INDEX `cart_details_product_idx` (`product_id`),
  CONSTRAINT `cart_details_cart_id_carts_id_fk`
    FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`)
    ON DELETE cascade ON UPDATE no action
);