CREATE TABLE `checkouts` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `checkouts_owner` ON `checkouts` (`owner`);--> statement-breakpoint
CREATE TABLE `plans` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`customer` text NOT NULL,
	`status` text NOT NULL,
	`until` integer NOT NULL,
	`stopping` integer NOT NULL,
	`changed` integer NOT NULL,
	`checked` integer NOT NULL,
	`tried` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `plans_owner` ON `plans` (`owner`);