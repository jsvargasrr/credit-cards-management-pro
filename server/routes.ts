import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import jwt from "jsonwebtoken";
import { storage } from "./storage";
import { 
  loginSchema, 
  createCardSchema, 
  updateCardSchema, 
  paymentSchema 
} from "@shared/schema";

interface AuthRequest extends Request {
  userId?: string;
}

const JWT_SECRET = process.env.SESSION_SECRET || "dev-secret-key-change-in-production";

function generateToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "24h" });
}

function verifyToken(token: string): { userId: string } | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    return { userId: decoded.userId };
  } catch {
    return null;
  }
}

function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token no proporcionado" });
  }

  const token = authHeader.slice(7);
  const decoded = verifyToken(token);
  
  if (!decoded) {
    return res.status(401).json({ message: "Token inválido o expirado" });
  }

  req.userId = decoded.userId;
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/v1/auth/login", async (req, res) => {
    try {
      const result = loginSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Datos inválidos",
          errors: result.error.flatten().fieldErrors,
        });
      }

      const { username, password } = result.data;
      const user = await storage.getUserByUsername(username);

      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Credenciales incorrectas" });
      }

      const token = generateToken(user.id);
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

      res.json({
        token,
        expiresAt,
        user: {
          id: user.id,
          username: user.username,
          fullName: user.fullName,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  });

  app.get("/api/v1/cards", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const cards = await storage.getCards(req.userId!);
      res.json(cards);
    } catch (error) {
      console.error("Get cards error:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  });

  app.get("/api/v1/cards/:id", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const card = await storage.getCard(req.params.id, req.userId!);
      if (!card) {
        return res.status(404).json({ message: "Tarjeta no encontrada" });
      }
      res.json(card);
    } catch (error) {
      console.error("Get card error:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  });

  app.post("/api/v1/cards", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const result = createCardSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Datos inválidos",
          errors: result.error.flatten().fieldErrors,
        });
      }

      const card = await storage.createCard(req.userId!, result.data);
      res.status(201).json(card);
    } catch (error) {
      console.error("Create card error:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  });

  app.put("/api/v1/cards/:id", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const result = updateCardSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Datos inválidos",
          errors: result.error.flatten().fieldErrors,
        });
      }

      const card = await storage.updateCard(req.params.id, req.userId!, result.data);
      if (!card) {
        return res.status(404).json({ message: "Tarjeta no encontrada" });
      }
      res.json(card);
    } catch (error) {
      console.error("Update card error:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  });

  app.delete("/api/v1/cards/:id", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const deleted = await storage.deleteCard(req.params.id, req.userId!);
      if (!deleted) {
        return res.status(404).json({ message: "Tarjeta no encontrada" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Delete card error:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  });

  app.post("/api/v1/payments", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const result = paymentSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Datos inválidos",
          errors: result.error.flatten().fieldErrors,
        });
      }

      const idempotencyKey = req.headers["idempotency-key"] as string | undefined;
      const transaction = await storage.createPayment(req.userId!, result.data, idempotencyKey);
      
      res.status(201).json(transaction);
    } catch (error) {
      console.error("Create payment error:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  });

  app.get("/api/v1/transactions", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const query = {
        page: req.query.page ? parseInt(req.query.page as string) : undefined,
        pageSize: req.query.pageSize ? parseInt(req.query.pageSize as string) : undefined,
        status: req.query.status as string | undefined,
        cardId: req.query.cardId as string | undefined,
        dateFrom: req.query.from as string | undefined,
        dateTo: req.query.to as string | undefined,
      };

      const transactions = await storage.getTransactions(req.userId!, query);
      res.json(transactions);
    } catch (error) {
      console.error("Get transactions error:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  });

  app.get("/api/v1/dashboard", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const dashboard = await storage.getDashboard(req.userId!);
      res.json(dashboard);
    } catch (error) {
      console.error("Get dashboard error:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  });

  return httpServer;
}
