import { sql } from "drizzle-orm";
import { pgTable, text, varchar, numeric, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  fullName: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const loginSchema = z.object({
  username: z.string().min(1, "El usuario es requerido"),
  password: z.string().min(1, "La contraseña es requerida"),
});

export type LoginRequest = z.infer<typeof loginSchema>;

export interface AuthResponse {
  token: string;
  refreshToken?: string;
  expiresAt: string;
  user: {
    id: string;
    username: string;
    fullName: string;
  };
}

export type CardBrand = "Visa" | "Mastercard" | "visa" | "mastercard" | 1 | 2;
export type CardStatus = "Active" | "Blocked" | "active" | "blocked" | 0 | 1;

export interface CreditCard {
  id: string;
  userId?: string;
  alias: string;
  brand: string | number;
  last4: string;
  tokenSimulado?: string;
  creditLimit: number;
  availableCredit: number;
  expMonth: number;
  expYear: number;
  status: string | number;
  createdAt?: string;
}

export const createCardSchema = z.object({
  alias: z.string().min(1, "El alias es requerido").max(50, "Máximo 50 caracteres"),
  brand: z.string().min(1, "Selecciona una marca"),
  last4: z.string().length(4, "Debe tener 4 dígitos").regex(/^\d{4}$/, "Solo dígitos"),
  creditLimit: z.number().min(100, "Mínimo $100").max(100000, "Máximo $100,000"),
  expMonth: z.number().min(1).max(12),
  expYear: z.number().min(2024).max(2040),
});

export type CreateCardRequest = z.infer<typeof createCardSchema>;

export const updateCardSchema = createCardSchema.partial().extend({
  status: z.number().min(0).max(1).optional(),
});
export type UpdateCardRequest = z.infer<typeof updateCardSchema>;

export type TransactionType = "Payment" | 1;
export type TransactionStatus = "Approved" | "Declined" | 1 | 2;

export interface Transaction {
  id: string;
  userId?: string;
  cardId: string;
  type: TransactionType | number;
  amount: number;
  currency: string;
  status: TransactionStatus | number;
  description: string;
  declineReason?: string | null;
  createdAt: string;
  card?: CreditCard;
}

export const paymentSchema = z.object({
  cardId: z.string().min(1, "Selecciona una tarjeta"),
  amount: z.number().min(0.01, "El monto debe ser mayor a 0"),
  currency: z.string().default("USD"),
  description: z.string().min(1, "La descripción es requerida").max(200, "Máximo 200 caracteres"),
});

export type PaymentRequest = z.infer<typeof paymentSchema>;

export interface TransactionsQuery {
  page?: number;
  pageSize?: number;
  status?: TransactionStatus;
  cardId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  totalPages: number;
  totalCount: number;
}

export interface DashboardSummary {
  totalCards: number;
  totalAvailableCredit: number;
  recentTransactionsCount: number;
  lastPayment?: Transaction;
}
