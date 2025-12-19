CREATE TABLE `public_deals` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`company_name` text NOT NULL,
	`company_domain` text,
	`company_logo` text,
	`one_liner` text,
	`product_insights` text,
	`traction_insights` text,
	`investment_dna` text,
	`team_info` text,
	`deck_slide_count` integer,
	`deck_r2_prefix` text,
	`deck_pdf_url` text,
	`is_published` integer DEFAULT false,
	`view_count` integer DEFAULT 0,
	`created_at` text DEFAULT 'CURRENT_TIMESTAMP',
	`updated_at` text DEFAULT 'CURRENT_TIMESTAMP',
	`published_at` text,
	`source_company_id` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `public_deals_slug_unique` ON `public_deals` (`slug`);--> statement-breakpoint
CREATE TABLE `waitlist_signups` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text NOT NULL,
	`name` text,
	`company` text,
	`role` text,
	`deal_slug` text,
	`source` text,
	`created_at` text DEFAULT 'CURRENT_TIMESTAMP'
);
