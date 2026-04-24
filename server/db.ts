import { eq, desc, and, gte, lte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, shortLinks, clicks, withdrawals, referrals, settings, fraudAttempts } from "../drizzle/schema";
import { ENV } from './_core/env';
import { nanoid } from 'nanoid';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
      referralCode: user.referralCode || nanoid(10),
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// LinkCash feature queries

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createShortLink(userId: number, originalUrl: string, shortCode: string, title?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(shortLinks).values({
    userId,
    originalUrl,
    shortCode,
    title,
  });
  return result;
}

export async function getShortLinkByCode(shortCode: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(shortLinks).where(eq(shortLinks.shortCode, shortCode)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getShortLinksByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(shortLinks).where(eq(shortLinks.userId, userId)).orderBy(desc(shortLinks.createdAt));
}

export async function recordClick(linkId: number, ipAddress: string, userAgent?: string, referrer?: string, isValid: boolean = true, earnings: number = 0) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(clicks).values({
    linkId,
    ipAddress,
    userAgent,
    referrer,
    isValid,
    earnings: earnings.toString(),
  });
}

export async function getClicksByLinkId(linkId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(clicks).where(eq(clicks.linkId, linkId)).orderBy(desc(clicks.createdAt));
}

export async function recordFraudAttempt(ipAddress: string, linkId: number | undefined, reason: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(fraudAttempts).values({
    ipAddress,
    linkId,
    reason,
  });
}

export async function getSettings() {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(settings).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateSettings(updates: Partial<typeof settings.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getSettings();
  if (!existing) {
    await db.insert(settings).values(updates as any);
  } else {
    await db.update(settings).set(updates).where(eq(settings.id, existing.id));
  }
}

export async function createWithdrawal(userId: number, amount: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(withdrawals).values({
    userId,
    amount: amount.toString(),
  });
  return result;
}

export async function getWithdrawalsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(withdrawals).where(eq(withdrawals.userId, userId)).orderBy(desc(withdrawals.createdAt));
}

export async function getAllWithdrawals() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(withdrawals).orderBy(desc(withdrawals.createdAt));
}

export async function updateWithdrawalStatus(withdrawalId: number, status: 'pending' | 'approved' | 'rejected') {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const updateData: any = { status };
  if (status === 'approved') {
    updateData.approvedAt = new Date();
  } else if (status === 'rejected') {
    updateData.rejectedAt = new Date();
  }
  
  await db.update(withdrawals).set(updateData).where(eq(withdrawals.id, withdrawalId));
}

export async function createReferral(referrerId: number, referredUserId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(referrals).values({
    referrerId,
    referredUserId,
  });
  return result;
}

export async function getReferralsByReferrerId(referrerId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(referrals).where(eq(referrals.referrerId, referrerId)).orderBy(desc(referrals.createdAt));
}

export async function getUserByReferralCode(referralCode: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.referralCode, referralCode)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserBalance(userId: number, newBalance: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(users).set({ balance: newBalance.toString() }).where(eq(users.id, userId));
}

export async function updateUserTotalEarnings(userId: number, newEarnings: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(users).set({ totalEarnings: newEarnings.toString() }).where(eq(users.id, userId));
}

export async function updateShortLinkStats(linkId: number, clicks: number, validClicks: number, earnings: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(shortLinks).set({ clicks, validClicks, earnings: earnings.toString() }).where(eq(shortLinks.id, linkId));
}

export async function updateReferralCommission(referralId: number, commission: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(referrals).set({ commissionEarned: commission.toString() }).where(eq(referrals.id, referralId));
}

export async function getRecentClicksByIp(ipAddress: string, minutes: number = 1) {
  const db = await getDb();
  if (!db) return [];
  const since = new Date(Date.now() - minutes * 60 * 1000);
  return await db.select().from(clicks).where(and(eq(clicks.ipAddress, ipAddress), gte(clicks.createdAt, since)));
}

export async function deleteShortLink(linkId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(shortLinks).where(eq(shortLinks.id, linkId));
}

export async function updateShortLinkTitle(linkId: number, title: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(shortLinks).set({ title }).where(eq(shortLinks.id, linkId));
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(users).orderBy(desc(users.createdAt));
}

export async function getAllShortLinks() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(shortLinks).orderBy(desc(shortLinks.createdAt));
}

export async function getUserByApiKey(apiKey: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.apiKey, apiKey)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}
