CREATE TABLE `trend_risk_cache` (
	`feed` text PRIMARY KEY NOT NULL,
	`baseline` text NOT NULL,
	`last_date` text NOT NULL,
	`observations` text NOT NULL,
	`updated_at` text NOT NULL
);
