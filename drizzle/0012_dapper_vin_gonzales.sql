ALTER TABLE `carts` ADD `session_token` varchar(64);--> statement-breakpoint
ALTER TABLE `carts` ADD CONSTRAINT `carts_session_token_unique` UNIQUE(`session_token`);