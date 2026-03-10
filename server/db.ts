import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, Transaction, InsertTransaction, ComplianceEvent, InsertComplianceEvent, transactions, complianceEvents } from "../drizzle/schema";
import { ENV } from './_core/env';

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

// Transaction queries
export async function createTransaction(userId: number, transaction: Omit<InsertTransaction, 'userId'>) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const result = await db.insert(transactions).values({
    ...transaction,
    userId,
  });
  return result;
}

export async function getUserTransactions(userId: number, filters?: { category?: string; type?: 'income' | 'expense'; startDate?: Date; endDate?: Date }) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const allTransactions = await db.select().from(transactions).where(eq(transactions.userId, userId));
  
  return allTransactions.filter(t => {
    if (filters?.category && t.category !== filters.category) return false;
    if (filters?.type && t.type !== filters.type) return false;
    return true;
  });
}

export async function getFinancialSummary(userId: number, startDate?: Date, endDate?: Date) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const allTransactions = await db.select().from(transactions).where(eq(transactions.userId, userId));
  
  const filtered = allTransactions.filter(t => {
    if (startDate && new Date(t.transactionDate) < startDate) return false;
    if (endDate && new Date(t.transactionDate) > endDate) return false;
    return true;
  });
  
  const income = filtered.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expenses = filtered.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const netProfit = income - expenses;
  const estimatedTax = Math.round(netProfit * 0.28); // Simplified 28% corporate tax
  
  return {
    income,
    expenses,
    netProfit,
    estimatedTax,
    transactionCount: filtered.length,
  };
}

// Compliance queries
export async function createComplianceEvent(userId: number, event: Omit<InsertComplianceEvent, 'userId'>) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  return db.insert(complianceEvents).values({
    ...event,
    userId,
  });
}

export async function getUserComplianceEvents(userId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  return db.select().from(complianceEvents).where(eq(complianceEvents.userId, userId));
}

export async function updateComplianceEventStatus(eventId: number, completed: boolean) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  return db.update(complianceEvents).set({ completed: completed ? 1 : 0 }).where(eq(complianceEvents.id, eventId));
}
