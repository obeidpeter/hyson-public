CREATE TABLE `audit` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`created` integer NOT NULL,
	`event` text NOT NULL,
	`subject` text NOT NULL,
	`actor` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `content` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`title` text NOT NULL,
	`body` text NOT NULL,
	`category` text NOT NULL,
	`live` integer NOT NULL,
	`revised` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `enquiries` (
	`reference` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`state` text NOT NULL,
	`tonnes_kg` integer NOT NULL,
	`created` integer NOT NULL,
	`revised` integer NOT NULL,
	`stage` text NOT NULL,
	`followup` text NOT NULL,
	`notes` text NOT NULL,
	`payload` text NOT NULL,
	`signature` text NOT NULL,
	`consent_version` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `enquiry_signature` ON `enquiries` (`signature`,`created`);--> statement-breakpoint
CREATE INDEX `enquiry_created` ON `enquiries` (`created`);--> statement-breakpoint
CREATE TABLE `intake` (
	`principal` text PRIMARY KEY NOT NULL,
	`reset` integer NOT NULL,
	`attempts` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `operators` (
	`role` text PRIMARY KEY NOT NULL,
	`identity` text NOT NULL,
	`created` integer NOT NULL
);
