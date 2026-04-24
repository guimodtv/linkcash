CREATE TABLE `clicks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`linkId` int NOT NULL,
	`ipAddress` varchar(45) NOT NULL,
	`userAgent` text,
	`referrer` text,
	`isValid` boolean NOT NULL DEFAULT true,
	`earnings` decimal(10,2) NOT NULL DEFAULT '0',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `clicks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `fraud_attempts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ipAddress` varchar(45) NOT NULL,
	`linkId` int,
	`reason` varchar(255) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `fraud_attempts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `referrals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`referrerId` int NOT NULL,
	`referredUserId` int NOT NULL,
	`commissionEarned` decimal(10,2) NOT NULL DEFAULT '0',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `referrals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`cpmValue` decimal(10,4) NOT NULL DEFAULT '0.50',
	`referralCommissionPercent` int NOT NULL DEFAULT 30,
	`minimumWithdrawal` decimal(10,2) NOT NULL DEFAULT '10.00',
	`adBannerUrl` text,
	`adBannerText` text,
	`adBannerDelay` int NOT NULL DEFAULT 8,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `settings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `short_links` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`originalUrl` text NOT NULL,
	`shortCode` varchar(12) NOT NULL,
	`title` varchar(255),
	`clicks` int NOT NULL DEFAULT 0,
	`validClicks` int NOT NULL DEFAULT 0,
	`earnings` decimal(10,2) NOT NULL DEFAULT '0',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `short_links_id` PRIMARY KEY(`id`),
	CONSTRAINT `short_links_shortCode_unique` UNIQUE(`shortCode`)
);
--> statement-breakpoint
CREATE TABLE `withdrawals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`requestedAt` timestamp NOT NULL DEFAULT (now()),
	`approvedAt` timestamp,
	`rejectedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `withdrawals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `balance` decimal(10,2) DEFAULT '0' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `totalEarnings` decimal(10,2) DEFAULT '0' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `referralCode` varchar(12) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `apiKey` varchar(64);--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_referralCode_unique` UNIQUE(`referralCode`);--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_apiKey_unique` UNIQUE(`apiKey`);--> statement-breakpoint
CREATE INDEX `linkIdIdx` ON `clicks` (`linkId`);--> statement-breakpoint
CREATE INDEX `ipAddressIdx` ON `clicks` (`ipAddress`);--> statement-breakpoint
CREATE INDEX `createdAtIdx` ON `clicks` (`createdAt`);--> statement-breakpoint
CREATE INDEX `ipAddressIdx` ON `fraud_attempts` (`ipAddress`);--> statement-breakpoint
CREATE INDEX `linkIdIdx` ON `fraud_attempts` (`linkId`);--> statement-breakpoint
CREATE INDEX `referrerIdIdx` ON `referrals` (`referrerId`);--> statement-breakpoint
CREATE INDEX `referredUserIdIdx` ON `referrals` (`referredUserId`);--> statement-breakpoint
CREATE INDEX `userIdIdx` ON `short_links` (`userId`);--> statement-breakpoint
CREATE INDEX `shortCodeIdx` ON `short_links` (`shortCode`);--> statement-breakpoint
CREATE INDEX `userIdIdx` ON `withdrawals` (`userId`);--> statement-breakpoint
CREATE INDEX `statusIdx` ON `withdrawals` (`status`);--> statement-breakpoint
CREATE INDEX `referralCodeIdx` ON `users` (`referralCode`);--> statement-breakpoint
CREATE INDEX `apiKeyIdx` ON `users` (`apiKey`);