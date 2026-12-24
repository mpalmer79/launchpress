CREATE TABLE `workspace` (
	`owner` text PRIMARY KEY NOT NULL,
	`revision` integer NOT NULL,
	`modified` text NOT NULL,
	`payload` text NOT NULL
);
