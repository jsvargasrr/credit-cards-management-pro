import { randomUUID } from "crypto";
import type { 
  User, 
  InsertUser, 
  CreditCard, 
  CreateCardRequest, 
  UpdateCardRequest,
  Transaction,
  PaymentRequest,
  TransactionsQuery,
  PaginatedResponse,
  DashboardSummary,
  CardBrand,
  CardStatus,
  TransactionStatus
} from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getCards(userId: string): Promise<CreditCard[]>;
  getCard(id: string, userId: string): Promise<CreditCard | undefined>;
  createCard(userId: string, data: CreateCardRequest): Promise<CreditCard>;
  updateCard(id: string, userId: string, data: UpdateCardRequest): Promise<CreditCard | undefined>;
  deleteCard(id: string, userId: string): Promise<boolean>;
  
  createPayment(userId: string, data: PaymentRequest): Promise<Transaction>;
  
  getTransactions(userId: string, query: TransactionsQuery): Promise<PaginatedResponse<Transaction>>;
  getRecentTransactionsCount(userId: string): Promise<number>;
  
  getDashboard(userId: string): Promise<DashboardSummary>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private cards: Map<string, CreditCard>;
  private transactions: Map<string, Transaction>;
  private idempotencyKeys: Map<string, Transaction>;

  constructor() {
    this.users = new Map();
    this.cards = new Map();
    this.transactions = new Map();
    this.idempotencyKeys = new Map();
    
    this.seedData();
  }

  private seedData() {
    const demoUser: User = {
      id: "demo-user-id",
      username: "demo",
      password: "demo123",
      fullName: "Usuario Demo",
      createdAt: new Date(),
    };
    this.users.set(demoUser.id, demoUser);

    const cards: CreditCard[] = [
      {
        id: randomUUID(),
        userId: demoUser.id,
        alias: "Visa Personal",
        brand: "Visa" as CardBrand,
        last4: "4532",
        tokenSimulado: "tok_visa_" + randomUUID().slice(0, 8),
        creditLimit: 10000,
        availableCredit: 7500,
        expMonth: 12,
        expYear: 2027,
        status: "Active" as CardStatus,
        createdAt: new Date().toISOString(),
      },
      {
        id: randomUUID(),
        userId: demoUser.id,
        alias: "Mastercard Gold",
        brand: "Mastercard" as CardBrand,
        last4: "8765",
        tokenSimulado: "tok_mc_" + randomUUID().slice(0, 8),
        creditLimit: 15000,
        availableCredit: 12000,
        expMonth: 6,
        expYear: 2026,
        status: "Active" as CardStatus,
        createdAt: new Date().toISOString(),
      },
      {
        id: randomUUID(),
        userId: demoUser.id,
        alias: "Visa Bloqueada",
        brand: "Visa" as CardBrand,
        last4: "1234",
        tokenSimulado: "tok_visa_" + randomUUID().slice(0, 8),
        creditLimit: 5000,
        availableCredit: 5000,
        expMonth: 3,
        expYear: 2025,
        status: "Blocked" as CardStatus,
        createdAt: new Date().toISOString(),
      },
    ];

    cards.forEach((card) => this.cards.set(card.id, card));

    const transactions: Transaction[] = [
      {
        id: randomUUID(),
        userId: demoUser.id,
        cardId: cards[0].id,
        type: "Payment",
        amount: 150.00,
        currency: "USD",
        status: "Approved" as TransactionStatus,
        description: "Pago de servicios - Electricidad",
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: randomUUID(),
        userId: demoUser.id,
        cardId: cards[0].id,
        type: "Payment",
        amount: 89.99,
        currency: "USD",
        status: "Approved" as TransactionStatus,
        description: "Suscripción Netflix",
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: randomUUID(),
        userId: demoUser.id,
        cardId: cards[1].id,
        type: "Payment",
        amount: 500.00,
        currency: "USD",
        status: "Declined" as TransactionStatus,
        description: "Compra en línea",
        declineReason: "Crédito insuficiente",
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: randomUUID(),
        userId: demoUser.id,
        cardId: cards[1].id,
        type: "Payment",
        amount: 2500.00,
        currency: "USD",
        status: "Approved" as TransactionStatus,
        description: "Pago de renta",
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: randomUUID(),
        userId: demoUser.id,
        cardId: cards[0].id,
        type: "Payment",
        amount: 45.50,
        currency: "USD",
        status: "Approved" as TransactionStatus,
        description: "Restaurante La Casa",
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];

    transactions.forEach((tx) => this.transactions.set(tx.id, tx));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      fullName: insertUser.fullName || "",
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getCards(userId: string): Promise<CreditCard[]> {
    return Array.from(this.cards.values()).filter((card) => card.userId === userId);
  }

  async getCard(id: string, userId: string): Promise<CreditCard | undefined> {
    const card = this.cards.get(id);
    if (card && card.userId === userId) {
      return card;
    }
    return undefined;
  }

  async createCard(userId: string, data: CreateCardRequest): Promise<CreditCard> {
    const card: CreditCard = {
      id: randomUUID(),
      userId,
      alias: data.alias,
      brand: data.brand,
      last4: data.last4,
      tokenSimulado: `tok_${data.brand.toLowerCase()}_${randomUUID().slice(0, 8)}`,
      creditLimit: data.creditLimit,
      availableCredit: data.creditLimit,
      expMonth: data.expMonth,
      expYear: data.expYear,
      status: "Active",
      createdAt: new Date().toISOString(),
    };
    this.cards.set(card.id, card);
    return card;
  }

  async updateCard(id: string, userId: string, data: UpdateCardRequest): Promise<CreditCard | undefined> {
    const card = await this.getCard(id, userId);
    if (!card) return undefined;

    const updated: CreditCard = {
      ...card,
      ...(data.alias !== undefined && { alias: data.alias }),
      ...(data.brand !== undefined && { brand: data.brand }),
      ...(data.last4 !== undefined && { last4: data.last4 }),
      ...(data.creditLimit !== undefined && { 
        creditLimit: data.creditLimit,
        availableCredit: Math.min(card.availableCredit, data.creditLimit),
      }),
      ...(data.expMonth !== undefined && { expMonth: data.expMonth }),
      ...(data.expYear !== undefined && { expYear: data.expYear }),
    };
    this.cards.set(id, updated);
    return updated;
  }

  async deleteCard(id: string, userId: string): Promise<boolean> {
    const card = await this.getCard(id, userId);
    if (!card) return false;
    this.cards.delete(id);
    return true;
  }

  async createPayment(userId: string, data: PaymentRequest, idempotencyKey?: string): Promise<Transaction> {
    if (idempotencyKey && this.idempotencyKeys.has(idempotencyKey)) {
      return this.idempotencyKeys.get(idempotencyKey)!;
    }

    const card = await this.getCard(data.cardId, userId);
    
    let status: TransactionStatus = "Approved";
    let declineReason: string | undefined;

    if (!card) {
      status = "Declined";
      declineReason = "Tarjeta no encontrada";
    } else if (card.status !== "Active") {
      status = "Declined";
      declineReason = "Tarjeta bloqueada";
    } else if (data.amount > card.availableCredit) {
      status = "Declined";
      declineReason = "Crédito insuficiente";
    }

    if (status === "Approved" && card) {
      const updatedCard = { ...card, availableCredit: card.availableCredit - data.amount };
      this.cards.set(card.id, updatedCard);
    }

    const transaction: Transaction = {
      id: randomUUID(),
      userId,
      cardId: data.cardId,
      type: "Payment",
      amount: data.amount,
      currency: data.currency || "USD",
      status,
      description: data.description,
      declineReason,
      createdAt: new Date().toISOString(),
      card: card || undefined,
    };

    this.transactions.set(transaction.id, transaction);

    if (idempotencyKey) {
      this.idempotencyKeys.set(idempotencyKey, transaction);
    }

    return transaction;
  }

  async getTransactions(userId: string, query: TransactionsQuery): Promise<PaginatedResponse<Transaction>> {
    let transactions = Array.from(this.transactions.values())
      .filter((tx) => tx.userId === userId);

    if (query.status) {
      transactions = transactions.filter((tx) => tx.status === query.status);
    }

    if (query.cardId) {
      transactions = transactions.filter((tx) => tx.cardId === query.cardId);
    }

    if (query.dateFrom) {
      const from = new Date(query.dateFrom);
      transactions = transactions.filter((tx) => new Date(tx.createdAt) >= from);
    }

    if (query.dateTo) {
      const to = new Date(query.dateTo);
      to.setHours(23, 59, 59, 999);
      transactions = transactions.filter((tx) => new Date(tx.createdAt) <= to);
    }

    transactions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const allCards = await this.getCards(userId);
    const cardsMap = new Map(allCards.map((c) => [c.id, c]));
    transactions = transactions.map((tx) => ({
      ...tx,
      card: cardsMap.get(tx.cardId),
    }));

    const page = query.page || 1;
    const pageSize = query.pageSize || 10;
    const totalCount = transactions.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const start = (page - 1) * pageSize;
    const data = transactions.slice(start, start + pageSize);

    return {
      data,
      page,
      pageSize,
      totalPages,
      totalCount,
    };
  }

  async getRecentTransactionsCount(userId: string): Promise<number> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    return Array.from(this.transactions.values())
      .filter((tx) => tx.userId === userId && new Date(tx.createdAt) >= thirtyDaysAgo)
      .length;
  }

  async getDashboard(userId: string): Promise<DashboardSummary> {
    const cards = await this.getCards(userId);
    const activeCards = cards.filter((c) => c.status === "Active");
    const totalAvailableCredit = activeCards.reduce((sum, c) => sum + c.availableCredit, 0);
    const recentTransactionsCount = await this.getRecentTransactionsCount(userId);
    
    const userTransactions = Array.from(this.transactions.values())
      .filter((tx) => tx.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    const lastPayment = userTransactions[0];

    return {
      totalCards: activeCards.length,
      totalAvailableCredit,
      recentTransactionsCount,
      lastPayment,
    };
  }
}

export const storage = new MemStorage();
