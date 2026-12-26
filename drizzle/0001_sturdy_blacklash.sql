ALTER TABLE `content` ADD `media` text DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE `content` ADD `draft` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `content` ADD `prior` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `content` ADD `published` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `content` ADD `version` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `enquiries` ADD `workflow` text DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE `enquiries` ADD `receipt` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `enquiries` ADD `replies` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `enquiries` ADD `notifications` text DEFAULT '{}' NOT NULL;