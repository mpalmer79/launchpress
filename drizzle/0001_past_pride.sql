CREATE TABLE `products` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`filename` text NOT NULL,
	`label` text NOT NULL,
	`bytes` integer NOT NULL,
	`created` text NOT NULL
);
