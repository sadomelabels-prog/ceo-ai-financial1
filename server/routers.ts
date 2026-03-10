import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { createTransaction, getUserTransactions, getFinancialSummary, getUserComplianceEvents, updateComplianceEventStatus } from "./db";
import { z } from "zod";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  transactions: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserTransactions(ctx.user.id);
    }),
    create: protectedProcedure
      .input(z.object({
        type: z.enum(["income", "expense"]),
        category: z.string(),
        amount: z.number().positive(),
        description: z.string().optional(),
        transactionDate: z.date(),
      }))
      .mutation(async ({ ctx, input }) => {
        return createTransaction(ctx.user.id, {
          type: input.type,
          category: input.category,
          amount: Math.round(input.amount * 100),
          description: input.description || "",
          transactionDate: input.transactionDate,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }),
  }),

  financials: router({
    summary: protectedProcedure.query(async ({ ctx }) => {
      return getFinancialSummary(ctx.user.id);
    }),
  }),

  compliance: router({
    events: protectedProcedure.query(async ({ ctx }) => {
      return getUserComplianceEvents(ctx.user.id);
    }),
    updateStatus: protectedProcedure
      .input(z.object({
        eventId: z.number(),
        completed: z.boolean(),
      }))
      .mutation(async ({ input }) => {
        return updateComplianceEventStatus(input.eventId, input.completed);
      }),
  }),
});

export type AppRouter = typeof appRouter;
