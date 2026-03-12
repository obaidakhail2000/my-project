import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";
import { validateUser, createUser, getUserByUsername } from "./auth";

function requireAuth(req: any, res: any, next: any) {
  if (!req.session?.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

function getRestaurantId(req: any): string {
  return req.session.userId;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // === AUTH ROUTES ===
  app.get(api.auth.me.path, (req: any, res) => {
    if (req.session?.userId) {
      return res.json({
        id: req.session.userId,
        username: req.session.username,
        restaurantId: req.session.userId,
      });
    }
    return res.json(null);
  });

  app.post(api.auth.login.path, async (req: any, res) => {
    try {
      const { username, password } = api.auth.login.input.parse(req.body);
      const user = await validateUser(username, password);
      if (!user) return res.status(401).json({ message: "Invalid username or password" });
      req.session.userId = user.id;
      req.session.username = user.username;
      return res.json({ id: user.id, username: user.username, restaurantId: user.id });
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      return res.status(500).json({ message: "Login failed" });
    }
  });

  app.post(api.auth.signup.path, async (req: any, res) => {
    try {
      const { username, password } = api.auth.signup.input.parse(req.body);
      const existing = await getUserByUsername(username);
      if (existing) return res.status(400).json({ message: "Username already taken" });
      const user = await createUser(username, password);
      req.session.userId = user.id;
      req.session.username = user.username;
      // Auto-create settings for new restaurant
      await storage.getSettings(user.id);
      return res.status(201).json({ id: user.id, username: user.username, restaurantId: user.id });
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      return res.status(500).json({ message: "Signup failed" });
    }
  });

  app.post(api.auth.logout.path, (req: any, res) => {
    req.session.destroy(() => res.json({ message: "Logged out" }));
  });

  // === PUBLIC ROUTES (no auth) ===
  app.get('/api/public/:restaurantId/settings', async (req, res) => {
    try {
      const { restaurantId } = req.params;
      const s = await storage.getPublicSettings(restaurantId);
      if (!s) {
        // Return defaults if no settings configured yet
        return res.json({ restaurantName: "Our Restaurant", googleReviewUrl: "" });
      }
      return res.json(s);
    } catch {
      return res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.post('/api/public/:restaurantId/reviews', async (req, res) => {
    try {
      const { restaurantId } = req.params;
      const input = api.public.createReview.input.parse(req.body);
      const review = await storage.createPublicReview(restaurantId, input);
      return res.status(201).json(review);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      return res.status(500).json({ message: "Failed to create review" });
    }
  });

  // === DASHBOARD (protected) ===
  app.get(api.dashboard.get.path, requireAuth, async (req, res) => {
    try {
      const data = await storage.getDashboardData(getRestaurantId(req));
      res.json(data);
    } catch {
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  // === SETTINGS (protected) ===
  app.get(api.settings.get.path, requireAuth, async (req, res) => {
    try {
      res.json(await storage.getSettings(getRestaurantId(req)));
    } catch {
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.put(api.settings.update.path, requireAuth, async (req, res) => {
    try {
      const input = api.settings.update.input.parse(req.body);
      res.json(await storage.updateSettings(getRestaurantId(req), input));
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Failed to update settings" });
    }
  });

  // === TABLES (protected) ===
  app.get(api.tables.list.path, requireAuth, async (req, res) => {
    try {
      res.json(await storage.getTables(getRestaurantId(req)));
    } catch {
      res.status(500).json({ message: "Failed to fetch tables" });
    }
  });

  app.post(api.tables.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.tables.create.input.parse(req.body);
      res.status(201).json(await storage.createTable(getRestaurantId(req), input));
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Failed to create table" });
    }
  });

  app.delete(api.tables.delete.path, requireAuth, async (req, res) => {
    try {
      await storage.deleteTable(getRestaurantId(req), Number(req.params.id));
      res.status(204).send();
    } catch {
      res.status(500).json({ message: "Failed to delete table" });
    }
  });

  // === REVIEWS (protected) ===
  app.get(api.reviews.list.path, requireAuth, async (req, res) => {
    try {
      res.json(await storage.getReviews(getRestaurantId(req)));
    } catch {
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.post(api.reviews.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.reviews.create.input.parse(req.body);
      res.status(201).json(await storage.createReview(getRestaurantId(req), input));
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  app.patch(api.reviews.updateReply.path, requireAuth, async (req, res) => {
    try {
      const { reply } = api.reviews.updateReply.input.parse(req.body);
      const updated = await storage.updateReviewReply(getRestaurantId(req), Number(req.params.id), reply);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Failed to update reply" });
    }
  });

  // === NOTIFICATIONS (protected) ===
  app.get(api.notifications.list.path, requireAuth, async (req, res) => {
    try {
      res.json(await storage.getNotifications(getRestaurantId(req)));
    } catch {
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.post(api.notifications.markRead.path, requireAuth, async (req, res) => {
    try {
      await storage.markAllNotificationsRead(getRestaurantId(req));
      res.json({ message: "All marked read" });
    } catch {
      res.status(500).json({ message: "Failed to mark read" });
    }
  });

  // === PRINT (protected) ===
  app.get(api.printing.getTopReviews.path, requireAuth, async (req, res) => {
    try {
      res.json(await storage.getTopReviews(getRestaurantId(req)));
    } catch {
      res.status(500).json({ message: "Failed to fetch top reviews" });
    }
  });

  return httpServer;
}
