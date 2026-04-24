import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import * as db from "./db";
import { nanoid } from "nanoid";
import { z } from "zod";
import { TRPCError } from "@trpc/server";

// Helper to validate URL
function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// Helper to generate short code
function generateShortCode(): string {
  return nanoid(6);
}

// Admin-only procedure
const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user?.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // User profile and stats
  user: router({
    getProfile: protectedProcedure.query(async ({ ctx }) => {
      const user = await db.getUserById(ctx.user!.id);
      return user || null;
    }),

    getStats: protectedProcedure.query(async ({ ctx }) => {
      const user = await db.getUserById(ctx.user!.id);
      if (!user) throw new TRPCError({ code: "NOT_FOUND" });

      const links = await db.getShortLinksByUserId(ctx.user!.id);
      const totalClicks = links.reduce((sum, link) => sum + link.clicks, 0);
      const totalValidClicks = links.reduce((sum, link) => sum + link.validClicks, 0);

      return {
        totalLinks: links.length,
        totalClicks,
        totalValidClicks,
        balance: user.balance,
        totalEarnings: user.totalEarnings,
        referralCode: user.referralCode,
      };
    }),

    getReferralLink: protectedProcedure.query(async ({ ctx }) => {
      const user = await db.getUserById(ctx.user!.id);
      if (!user) throw new TRPCError({ code: "NOT_FOUND" });
      return {
        referralCode: user.referralCode,
        referralLink: `/auth?ref=${user.referralCode}`,
      };
    }),

    getReferralStats: protectedProcedure.query(async ({ ctx }) => {
      const referrals = await db.getReferralsByReferrerId(ctx.user!.id);
      const totalCommission = referrals.reduce((sum, ref) => sum + parseFloat(ref.commissionEarned.toString()), 0);
      return {
        totalReferrals: referrals.length,
        totalCommission,
        referrals: referrals.map((ref) => ({
          id: ref.id,
          referredUserId: ref.referredUserId,
          commissionEarned: parseFloat(ref.commissionEarned.toString()),
          createdAt: ref.createdAt,
        })),
      };
    }),
  }),

  // Short links management
  links: router({
    create: protectedProcedure
      .input(z.object({ originalUrl: z.string().url(), title: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        if (!isValidUrl(input.originalUrl)) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid URL" });
        }

        const shortCode = generateShortCode();
        await db.createShortLink(ctx.user!.id, input.originalUrl, shortCode, input.title);

        return {
          shortCode,
          shortUrl: `/r/${shortCode}`,
          originalUrl: input.originalUrl,
        };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      const links = await db.getShortLinksByUserId(ctx.user!.id);
      return links.map((link) => ({
        id: link.id,
        shortCode: link.shortCode,
        shortUrl: `/r/${link.shortCode}`,
        originalUrl: link.originalUrl,
        title: link.title,
        clicks: link.clicks,
        validClicks: link.validClicks,
        earnings: parseFloat(link.earnings.toString()),
        createdAt: link.createdAt,
      }));
    }),

    getDetails: protectedProcedure
      .input(z.object({ linkId: z.number() }))
      .query(async ({ ctx, input }) => {
        const link = await db.getShortLinkByCode(input.linkId.toString());
        if (!link || link.userId !== ctx.user!.id) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        const clicks = await db.getClicksByLinkId(link.id);
        return {
          id: link.id,
          shortCode: link.shortCode,
          originalUrl: link.originalUrl,
          title: link.title,
          clicks: link.clicks,
          validClicks: link.validClicks,
          earnings: parseFloat(link.earnings.toString()),
          createdAt: link.createdAt,
          recentClicks: clicks.slice(0, 10).map((c) => ({
            id: c.id,
            isValid: c.isValid,
            earnings: parseFloat(c.earnings.toString()),
            createdAt: c.createdAt,
          })),
        };
      }),

    update: protectedProcedure
      .input(z.object({ linkId: z.number(), title: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const link = await db.getShortLinkByCode(input.linkId.toString());
        if (!link || link.userId !== ctx.user!.id) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        await db.updateShortLinkTitle(link.id, input.title);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ linkId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const link = await db.getShortLinkByCode(input.linkId.toString());
        if (!link || link.userId !== ctx.user!.id) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        await db.deleteShortLink(link.id);
        return { success: true };
      }),
  }),

  // Clicks and redirects
  clicks: router({
    recordClick: publicProcedure
      .input(
        z.object({
          shortCode: z.string(),
          ipAddress: z.string(),
          userAgent: z.string().optional(),
          referrer: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const link = await db.getShortLinkByCode(input.shortCode);
        if (!link) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Link not found" });
        }

        const settings = await db.getSettings();
        const cpmValue = settings ? parseFloat(settings.cpmValue.toString()) : 0.5;

        // Anti-fraud checks
        const recentClicks = await db.getRecentClicksByIp(input.ipAddress, 1);
        let isValid = true;
        let fraudReason = "";

        if (recentClicks.length > 0) {
          isValid = false;
          fraudReason = "Multiple clicks from same IP within 1 minute";
          await db.recordFraudAttempt(input.ipAddress, link.id, fraudReason);
        }

        // Check for bot User-Agent
        const botPatterns = ["bot", "crawler", "spider", "scraper", "curl", "wget"];
        if (input.userAgent && botPatterns.some((pattern) => input.userAgent!.toLowerCase().includes(pattern))) {
          isValid = false;
          fraudReason = "Suspicious User-Agent detected";
          await db.recordFraudAttempt(input.ipAddress, link.id, fraudReason);
        }

        const earnings = isValid ? cpmValue / 1000 : 0;
        await db.recordClick(link.id, input.ipAddress, input.userAgent, input.referrer, isValid, earnings);

        if (isValid) {
          // Update link stats
          const updatedLink = await db.getShortLinkByCode(input.shortCode);
          if (updatedLink) {
            const newValidClicks = updatedLink.validClicks + 1;
            const newEarnings = parseFloat(updatedLink.earnings.toString()) + earnings;
            await db.updateShortLinkStats(link.id, updatedLink.clicks + 1, newValidClicks, newEarnings);

            // Update user balance and earnings
            const user = await db.getUserById(link.userId);
            if (user) {
              const newBalance = parseFloat(user.balance.toString()) + earnings;
              const newTotalEarnings = parseFloat(user.totalEarnings.toString()) + earnings;
              await db.updateUserBalance(link.userId, newBalance);
              await db.updateUserTotalEarnings(link.userId, newTotalEarnings);

              // Handle referral commission
              const referral = await db.getReferralsByReferrerId(link.userId);
              if (referral.length > 0 && settings) {
                const commissionPercent = settings.referralCommissionPercent;
                const commission = (earnings * commissionPercent) / 100;
                // Update referrer's balance with commission
                const referrer = await db.getUserById(referral[0].referrerId);
                if (referrer) {
                  const referrerNewBalance = parseFloat(referrer.balance.toString()) + commission;
                  await db.updateUserBalance(referral[0].referrerId, referrerNewBalance);
                  await db.updateReferralCommission(referral[0].id, parseFloat(referral[0].commissionEarned.toString()) + commission);
                }
              }
            }
          }
        }

        return {
          isValid,
          earnings,
          originalUrl: link.originalUrl,
        };
      }),
  }),

  // Withdrawals
  withdrawals: router({
    create: protectedProcedure
      .input(z.object({ amount: z.number().positive() }))
      .mutation(async ({ ctx, input }) => {
        const user = await db.getUserById(ctx.user!.id);
        if (!user) throw new TRPCError({ code: "NOT_FOUND" });

        const settings = await db.getSettings();
        const minimumWithdrawal = settings ? parseFloat(settings.minimumWithdrawal.toString()) : 10;

        if (input.amount < minimumWithdrawal) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `Minimum withdrawal is ${minimumWithdrawal}`,
          });
        }

        if (parseFloat(user.balance.toString()) < input.amount) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Insufficient balance" });
        }

        await db.createWithdrawal(ctx.user!.id, input.amount);
        return { success: true };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      const withdrawals = await db.getWithdrawalsByUserId(ctx.user!.id);
      return withdrawals.map((w) => ({
        id: w.id,
        amount: parseFloat(w.amount.toString()),
        status: w.status,
        requestedAt: w.requestedAt,
        approvedAt: w.approvedAt,
        rejectedAt: w.rejectedAt,
      }));
    }),
  }),

  // Settings (admin only)
  settings: router({
    get: publicProcedure.query(async () => {
      const settings = await db.getSettings();
      if (!settings) {
        return {
          cpmValue: 0.5,
          referralCommissionPercent: 30,
          minimumWithdrawal: 10,
          adBannerUrl: "",
          adBannerText: "",
          adBannerDelay: 8,
        };
      }

      return {
        cpmValue: parseFloat(settings.cpmValue.toString()),
        referralCommissionPercent: settings.referralCommissionPercent,
        minimumWithdrawal: parseFloat(settings.minimumWithdrawal.toString()),
        adBannerUrl: settings.adBannerUrl || "",
        adBannerText: settings.adBannerText || "",
        adBannerDelay: settings.adBannerDelay,
      };
    }),

    update: adminProcedure
      .input(
        z.object({
          cpmValue: z.number().optional(),
          referralCommissionPercent: z.number().optional(),
          minimumWithdrawal: z.number().optional(),
          adBannerUrl: z.string().optional(),
          adBannerText: z.string().optional(),
          adBannerDelay: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const updates: any = {};
        if (input.cpmValue !== undefined) updates.cpmValue = input.cpmValue.toString();
        if (input.referralCommissionPercent !== undefined) updates.referralCommissionPercent = input.referralCommissionPercent;
        if (input.minimumWithdrawal !== undefined) updates.minimumWithdrawal = input.minimumWithdrawal.toString();
        if (input.adBannerUrl !== undefined) updates.adBannerUrl = input.adBannerUrl;
        if (input.adBannerText !== undefined) updates.adBannerText = input.adBannerText;
        if (input.adBannerDelay !== undefined) updates.adBannerDelay = input.adBannerDelay;

        await db.updateSettings(updates);
        return { success: true };
      }),
  }),

  // Admin routes
  admin: router({
    getAllUsers: adminProcedure.query(async () => {
      const users = await db.getAllUsers();
      return users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        balance: parseFloat(u.balance.toString()),
        totalEarnings: parseFloat(u.totalEarnings.toString()),
        role: u.role,
        createdAt: u.createdAt,
      }));
    }),

    getAllLinks: adminProcedure.query(async () => {
      const links = await db.getAllShortLinks();
      return links.map((link) => ({
        id: link.id,
        userId: link.userId,
        shortCode: link.shortCode,
        originalUrl: link.originalUrl,
        title: link.title,
        clicks: link.clicks,
        validClicks: link.validClicks,
        earnings: parseFloat(link.earnings.toString()),
        createdAt: link.createdAt,
      }));
    }),

    getAllWithdrawals: adminProcedure.query(async () => {
      const withdrawals = await db.getAllWithdrawals();
      return withdrawals.map((w) => ({
        id: w.id,
        userId: w.userId,
        amount: parseFloat(w.amount.toString()),
        status: w.status,
        requestedAt: w.requestedAt,
        approvedAt: w.approvedAt,
        rejectedAt: w.rejectedAt,
      }));
    }),

    approveWithdrawal: adminProcedure
      .input(z.object({ withdrawalId: z.number() }))
      .mutation(async ({ input }) => {
        await db.updateWithdrawalStatus(input.withdrawalId, "approved");
        return { success: true };
      }),

    rejectWithdrawal: adminProcedure
      .input(z.object({ withdrawalId: z.number() }))
      .mutation(async ({ input }) => {
        // Get withdrawal to refund balance
        const withdrawals = await db.getAllWithdrawals();
        const withdrawal = withdrawals.find((w) => w.id === input.withdrawalId);
        if (withdrawal) {
          const user = await db.getUserById(withdrawal.userId);
          if (user) {
            const newBalance = parseFloat(user.balance.toString()) + parseFloat(withdrawal.amount.toString());
            await db.updateUserBalance(withdrawal.userId, newBalance);
          }
        }

        await db.updateWithdrawalStatus(input.withdrawalId, "rejected");
        return { success: true };
      }),

    promoteToAdmin: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input }) => {
        // This would require updating user role in DB
        // For now, we'll just return success
        return { success: true };
      }),
  }),

  // Public API for external integrations
  api: router({
    generateLink: publicProcedure
      .input(
        z.object({
          apiKey: z.string(),
          originalUrl: z.string().url(),
          title: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const user = await db.getUserByApiKey(input.apiKey);
        if (!user) {
          throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid API key" });
        }

        if (!isValidUrl(input.originalUrl)) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid URL" });
        }

        const shortCode = generateShortCode();
        await db.createShortLink(user.id, input.originalUrl, shortCode, input.title);

        return {
          shortCode,
          shortUrl: `/r/${shortCode}`,
          originalUrl: input.originalUrl,
        };
      }),

    getStats: publicProcedure
      .input(
        z.object({
          apiKey: z.string(),
          shortCode: z.string(),
        })
      )
      .query(async ({ input }) => {
        const user = await db.getUserByApiKey(input.apiKey);
        if (!user) {
          throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid API key" });
        }

        const link = await db.getShortLinkByCode(input.shortCode);
        if (!link || link.userId !== user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Link not found" });
        }

        return {
          shortCode: link.shortCode,
          originalUrl: link.originalUrl,
          clicks: link.clicks,
          validClicks: link.validClicks,
          earnings: parseFloat(link.earnings.toString()),
          createdAt: link.createdAt,
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
