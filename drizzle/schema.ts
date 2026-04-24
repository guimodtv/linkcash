import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  boolean,
  unique,
  index,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with LinkCash-specific fields for balance, earnings, and referral system.
 */
export const users = mysqlTable(
  "users",
  {
    id: int("id").autoincrement().primaryKey(),
    openId: varchar("openId", { length: 64 }).notNull().unique(),
    name: text("name"),
    email: varchar("email", { length: 320 }),
    loginMethod: varchar("loginMethod", { length: 64 }),
    role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
    balance: decimal("balance", { precision: 10, scale: 2 }).default("0").notNull(),
    totalEarnings: decimal("totalEarnings", { precision: 10, scale: 2 }).default("0").notNull(),
    referralCode: varchar("referralCode", { length: 12 }).notNull().unique(),
    apiKey: varchar("apiKey", { length: 64 }).unique(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
    lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
  },
  (table) => ({
    referralCodeIdx: index("referralCodeIdx").on(table.referralCode),
    apiKeyIdx: index("apiKeyIdx").on(table.apiKey),
  })
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Short links table: stores encurtated links with statistics
 */
export const shortLinks = mysqlTable(
  "short_links",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    originalUrl: text("originalUrl").notNull(),
    shortCode: varchar("shortCode", { length: 12 }).notNull().unique(),
    title: varchar("title", { length: 255 }),
    clicks: int("clicks").default(0).notNull(),
    validClicks: int("validClicks").default(0).notNull(),
    earnings: decimal("earnings", { precision: 10, scale: 2 }).default("0").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("userIdIdx").on(table.userId),
    shortCodeIdx: index("shortCodeIdx").on(table.shortCode),
  })
);

export type ShortLink = typeof shortLinks.$inferSelect;
export type InsertShortLink = typeof shortLinks.$inferInsert;

/**
 * Clicks table: detailed record of each click with validation info
 */
export const clicks = mysqlTable(
  "clicks",
  {
    id: int("id").autoincrement().primaryKey(),
    linkId: int("linkId").notNull(),
    ipAddress: varchar("ipAddress", { length: 45 }).notNull(),
    userAgent: text("userAgent"),
    referrer: text("referrer"),
    isValid: boolean("isValid").default(true).notNull(),
    earnings: decimal("earnings", { precision: 10, scale: 2 }).default("0").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    linkIdIdx: index("linkIdIdx").on(table.linkId),
    ipAddressIdx: index("ipAddressIdx").on(table.ipAddress),
    createdAtIdx: index("createdAtIdx").on(table.createdAt),
  })
);

export type Click = typeof clicks.$inferSelect;
export type InsertClick = typeof clicks.$inferInsert;

/**
 * Withdrawals table: tracks user withdrawal requests and their status
 */
export const withdrawals = mysqlTable(
  "withdrawals",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
    status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
    requestedAt: timestamp("requestedAt").defaultNow().notNull(),
    approvedAt: timestamp("approvedAt"),
    rejectedAt: timestamp("rejectedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("userIdIdx").on(table.userId),
    statusIdx: index("statusIdx").on(table.status),
  })
);

export type Withdrawal = typeof withdrawals.$inferSelect;
export type InsertWithdrawal = typeof withdrawals.$inferInsert;

/**
 * Settings table: global configuration for CPM, referral commission, etc.
 */
export const settings = mysqlTable("settings", {
  id: int("id").autoincrement().primaryKey(),
  cpmValue: decimal("cpmValue", { precision: 10, scale: 4 }).default("0.50").notNull(),
  referralCommissionPercent: int("referralCommissionPercent").default(30).notNull(),
  minimumWithdrawal: decimal("minimumWithdrawal", { precision: 10, scale: 2 }).default("10.00").notNull(),
  adBannerUrl: text("adBannerUrl"),
  adBannerText: text("adBannerText"),
  adBannerDelay: int("adBannerDelay").default(8).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Settings = typeof settings.$inferSelect;
export type InsertSettings = typeof settings.$inferInsert;

/**
 * Referrals table: tracks referrer-referred relationships and commissions
 */
export const referrals = mysqlTable(
  "referrals",
  {
    id: int("id").autoincrement().primaryKey(),
    referrerId: int("referrerId").notNull(),
    referredUserId: int("referredUserId").notNull(),
    commissionEarned: decimal("commissionEarned", { precision: 10, scale: 2 }).default("0").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    referrerIdIdx: index("referrerIdIdx").on(table.referrerId),
    referredUserIdIdx: index("referredUserIdIdx").on(table.referredUserId),
  })
);

export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = typeof referrals.$inferInsert;

/**
 * Fraud attempts table: logs suspicious activity for monitoring
 */
export const fraudAttempts = mysqlTable(
  "fraud_attempts",
  {
    id: int("id").autoincrement().primaryKey(),
    ipAddress: varchar("ipAddress", { length: 45 }).notNull(),
    linkId: int("linkId"),
    reason: varchar("reason", { length: 255 }).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    ipAddressIdx: index("ipAddressIdx").on(table.ipAddress),
    linkIdIdx: index("linkIdIdx").on(table.linkId),
  })
);

export type FraudAttempt = typeof fraudAttempts.$inferSelect;
export type InsertFraudAttempt = typeof fraudAttempts.$inferInsert;
