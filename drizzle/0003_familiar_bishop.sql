CREATE TABLE `credits` (
	`id` text PRIMARY KEY NOT NULL,
	`recipient` text NOT NULL,
	`actor` text NOT NULL,
	`amount` integer NOT NULL,
	`note` text NOT NULL,
	`created` integer NOT NULL
);
