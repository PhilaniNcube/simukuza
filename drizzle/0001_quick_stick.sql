CREATE TABLE `staff_invitations` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`token_hash` text NOT NULL,
	`role` text DEFAULT 'staff' NOT NULL,
	`invited_by` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`expires_at` integer NOT NULL,
	`accepted_at` integer,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`invited_by`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `staff_invitations_token_hash_unique` ON `staff_invitations` (`token_hash`);--> statement-breakpoint
CREATE INDEX `staff_invitations_email_idx` ON `staff_invitations` (`email`);--> statement-breakpoint
CREATE INDEX `staff_invitations_status_idx` ON `staff_invitations` (`status`);--> statement-breakpoint
ALTER TABLE `cars` ADD `listing_status` text DEFAULT 'published' NOT NULL;--> statement-breakpoint
ALTER TABLE `cars` ADD `rejection_reason` text;--> statement-breakpoint
ALTER TABLE `cars` ADD `reviewed_by` text REFERENCES user(id);--> statement-breakpoint
ALTER TABLE `cars` ADD `reviewed_at` text;--> statement-breakpoint
CREATE INDEX `cars_listing_status_idx` ON `cars` (`listing_status`);--> statement-breakpoint
ALTER TABLE `dealerships` ADD `status` text DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE `dealerships` ADD `verified_by` text REFERENCES user(id);--> statement-breakpoint
ALTER TABLE `dealerships` ADD `verified_at` text;--> statement-breakpoint
CREATE UNIQUE INDEX `dealerships_profile_id_unique` ON `dealerships` (`profile_id`);--> statement-breakpoint
ALTER TABLE `session` ADD `impersonated_by` text;--> statement-breakpoint
ALTER TABLE `user` ADD `role` text DEFAULT 'buyer' NOT NULL;--> statement-breakpoint
ALTER TABLE `user` ADD `banned` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `user` ADD `ban_reason` text;--> statement-breakpoint
ALTER TABLE `user` ADD `ban_expires` integer;