import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { customers, campaigns, reviews } from "@shared/schema";
import { db } from "./db";
import { validateUser, createUser, getUserByUsername } from "./auth";

function requireAuth(req: any, res: any, next: any) {
  if (!req.session?.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // === AUTH ROUTES ===
  app.get(api.auth.me.path, (req: any, res) => {
    if (req.session?.userId) {
      return res.json({ id: req.session.userId, username: req.session.username });
    }
    return res.json(null);
  });

  app.post(api.auth.login.path, async (req: any, res) => {
    try {
      const { username, password } = api.auth.login.input.parse(req.body);
      const user = await validateUser(username, password);
      if (!user) {
        return res.status(401).json({ message: "Invalid username or password" });
      }
      req.session.userId = user.id;
      req.session.username = user.username;
      return res.json({ id: user.id, username: user.username });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      return res.status(500).json({ message: "Login failed" });
    }
  });

  app.post(api.auth.signup.path, async (req: any, res) => {
    try {
      const { username, password } = api.auth.signup.input.parse(req.body);
      const existing = await getUserByUsername(username);
      if (existing) {
        return res.status(400).json({ message: "Username already taken" });
      }
      const user = await createUser(username, password);
      req.session.userId = user.id;
      req.session.username = user.username;
      return res.status(201).json({ id: user.id, username: user.username });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      return res.status(500).json({ message: "Signup failed" });
    }
  });

  app.post(api.auth.logout.path, (req: any, res) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out" });
    });
  });

  // === DASHBOARD ===
  app.get(api.dashboard.get.path, async (req, res) => {
    try {
      const data = await storage.getDashboardData();
      res.json(data);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  // === SETTINGS ===
  app.get(api.settings.get.path, async (req, res) => {
    try {
      res.json(await storage.getSettings());
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.put(api.settings.update.path, requireAuth, async (req, res) => {
    try {
      const input = api.settings.update.input.parse(req.body);
      res.json(await storage.updateSettings(input));
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Failed to update settings" });
    }
  });

  // === TABLES ===
  app.get(api.tables.list.path, async (req, res) => {
    try {
      res.json(await storage.getTables());
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch tables" });
    }
  });

  app.post(api.tables.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.tables.create.input.parse(req.body);
      res.status(201).json(await storage.createTable(input));
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Failed to create table" });
    }
  });

  app.delete(api.tables.delete.path, requireAuth, async (req, res) => {
    try {
      await storage.deleteTable(Number(req.params.id));
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Failed to delete table" });
    }
  });

  // === REVIEWS ===
  app.get(api.reviews.list.path, async (req, res) => {
    try {
      res.json(await storage.getReviews());
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.post(api.reviews.create.path, async (req, res) => {
    try {
      const input = api.reviews.create.input.parse(req.body);
      res.status(201).json(await storage.createReview(input));
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  app.patch(api.reviews.updateReply.path, requireAuth, async (req, res) => {
    try {
      const { reply } = api.reviews.updateReply.input.parse(req.body);
      const id = Number(req.params.id);
      const updated = await storage.updateReviewReply(id, reply);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Failed to update reply" });
    }
  });

  // === NOTIFICATIONS ===
  app.get(api.notifications.list.path, requireAuth, async (req, res) => {
    try {
      res.json(await storage.getNotifications());
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.post(api.notifications.markRead.path, requireAuth, async (req, res) => {
    try {
      await storage.markAllNotificationsRead();
      res.json({ message: "All marked read" });
    } catch (err) {
      res.status(500).json({ message: "Failed to mark notifications read" });
    }
  });

  // === PRINT ===
  app.get(api.printing.getTopReviews.path, async (req, res) => {
    try {
      res.json(await storage.getTopReviews());
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch top reviews" });
    }
  });

  // === SEED DATA ===
  setTimeout(async () => {
    try {
      const allCustomers = await db.select().from(customers);
      if (allCustomers.length === 0) {
        await db.insert(customers).values([
          { name: "Sarah Mitchell" },
          { name: "James Torres" },
          { name: "Aisha Patel" },
          { name: "Carlos Rivera" },
          { name: "Emma Johnson" },
        ]);
        await db.insert(campaigns).values([
          { name: "Summer Special Campaign" },
          { name: "Weekend Brunch Promo" },
          { name: "Loyalty Members Offer" },
        ]);
      }

      const existingReviews = await db.select().from(reviews);
      if (existingReviews.length === 0) {
        await storage.createReview({ rating: 5, feedback: "The food was absolutely amazing and the staff was incredibly friendly. Best dining experience in the city!" });
        await storage.createReview({ rating: 5, feedback: "Excellent service and delicious food. Everything was perfect - the ambiance, the taste, the presentation!" });
        await storage.createReview({ rating: 4, feedback: "Great place with tasty food. Slightly long wait time but the meal was worth it. Will come back!" });
        await storage.createReview({ rating: 4, feedback: "Very nice place, good service. The food was delicious, especially the pasta. A little noisy on weekends." });
        await storage.createReview({ rating: 2, feedback: "Food was cold when it arrived and the service was slow. We had to wait a long time for our order. Disappointing." });
        await storage.createReview({ rating: 1, feedback: "Terrible experience. The waiter was rude and the cold food took 40 minutes to arrive. Definitely not returning." });
        await storage.createReview({ rating: 3, feedback: "Average experience. Food was okay but nothing special. The waiting area could use improvement." });
        await storage.createReview({ rating: 5, feedback: "Outstanding restaurant! The chef really knows their craft. Every dish was a masterpiece. Highly recommended!" });
      }
    } catch (e) {
      console.error("Seed error:", e);
    }
  }, 1500);

  return httpServer;
}
