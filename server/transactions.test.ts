import { describe, it, expect, beforeAll } from "vitest";
import { createTransaction, getUserTransactions, getFinancialSummary } from "./db";

describe("Transaction Management", () => {
  const testUserId = 1;

  describe("createTransaction", () => {
    it("should create an income transaction", async () => {
      const result = await createTransaction(testUserId, {
        type: "income",
        category: "Sales",
        amount: 50000,
        description: "Test income",
        transactionDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(result).toBeDefined();
    });

    it("should create an expense transaction", async () => {
      const result = await createTransaction(testUserId, {
        type: "expense",
        category: "Office Rent",
        amount: 8000,
        description: "Monthly rent",
        transactionDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(result).toBeDefined();
    });
  });

  describe("getUserTransactions", () => {
    it("should retrieve all transactions for a user", async () => {
      const transactions = await getUserTransactions(testUserId);
      expect(Array.isArray(transactions)).toBe(true);
      expect(transactions.length).toBeGreaterThan(0);
    });

    it("should filter transactions by type", async () => {
      const incomeTransactions = await getUserTransactions(testUserId, {
        type: "income",
      });
      expect(Array.isArray(incomeTransactions)).toBe(true);
      incomeTransactions.forEach((tx) => {
        expect(tx.type).toBe("income");
      });
    });

    it("should filter transactions by category", async () => {
      const rentTransactions = await getUserTransactions(testUserId, {
        category: "Office Rent",
      });
      expect(Array.isArray(rentTransactions)).toBe(true);
      rentTransactions.forEach((tx) => {
        expect(tx.category).toBe("Office Rent");
      });
    });
  });

  describe("getFinancialSummary", () => {
    it("should calculate financial summary", async () => {
      const summary = await getFinancialSummary(testUserId);

      expect(summary).toHaveProperty("income");
      expect(summary).toHaveProperty("expenses");
      expect(summary).toHaveProperty("netProfit");
      expect(summary).toHaveProperty("estimatedTax");
      expect(summary).toHaveProperty("transactionCount");

      expect(typeof summary.income).toBe("number");
      expect(typeof summary.expenses).toBe("number");
      expect(typeof summary.netProfit).toBe("number");
      expect(typeof summary.estimatedTax).toBe("number");
    });

    it("should calculate net profit correctly", async () => {
      const summary = await getFinancialSummary(testUserId);
      const expectedNetProfit = summary.income - summary.expenses;
      expect(summary.netProfit).toBe(expectedNetProfit);
    });

    it("should calculate tax estimate as 28% of net profit", async () => {
      const summary = await getFinancialSummary(testUserId);
      const expectedTax = Math.round(summary.netProfit * 0.28);
      expect(summary.estimatedTax).toBe(expectedTax);
    });
  });
});
