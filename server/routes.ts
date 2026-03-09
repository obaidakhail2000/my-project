import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { customers, campaigns, reviews } from "@shared/schema";
import { db } from "./db";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Seed initial data if empty
  setTimeout(async () => {
    try {
      const allCustomers = await db.select().from(customers);
      if (allCustomers.length === 0) {
        await db.insert(customers).values([
          { name: "John Doe" },
          { name: "Jane Smith" },
          { name: "Alice Johnson" },
        ]);
        
        await db.insert(campaigns).values([
          { name: "Summer Discount" },
          { name: "Welcome Back" },
        ]);
        
        const r1 = await storage.createReview({
          rating: 5,
          feedback: "The food was amazing and the staff was very friendly. Great place!",
        });
        const r2 = await storage.createReview({
          rating: 4,
          feedback: "Delicious food, but we had to wait a little long time.",
        });
        const r3 = await storage.createReview({
          rating: 2,
          feedback: "The food was cold and the waiter was rude. Very slow service.",
        });
        const r4 = await storage.createReview({
          rating: 5,
          feedback: "Excellent! Everything was perfect. Tasty and nice place.",
        });
        const r5 = await storage.createReview({
          rating: 1,
          feedback: "Terrible experience. Cold food and waiting for an hour.",
        });
      }
    } catch (e) {
      console.error("Seed error:", e);
    }
  }, 1000);

  app.get(api.dashboard.get.path, async (req, res) => {
    try {
      const data = await storage.getDashboardData();
      res.json(data);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  app.get(api.settings.get.path, async (req, res) => {
    try {
      const data = await storage.getSettings();
      res.json(data);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.put(api.settings.update.path, async (req, res) => {
    try {
      const input = api.settings.update.input.parse(req.body);
      const data = await storage.updateSettings(input);
      res.json(data);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Failed to update settings" });
    }
  });

  app.get(api.tables.list.path, async (req, res) => {
    try {
      const data = await storage.getTables();
      res.json(data);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch tables" });
    }
  });

  app.post(api.tables.create.path, async (req, res) => {
    try {
      const input = api.tables.create.input.parse(req.body);
      const data = await storage.createTable(input);
      res.status(201).json(data);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Failed to create table" });
    }
  });

  app.delete(api.tables.delete.path, async (req, res) => {
    try {
      await storage.deleteTable(Number(req.params.id));
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Failed to delete table" });
    }
  });

  app.get(api.reviews.list.path, async (req, res) => {
    try {
      const data = await storage.getReviews();
      res.json(data);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.post(api.reviews.create.path, async (req, res) => {
    try {
      const input = api.reviews.create.input.parse(req.body);
      const data = await storage.createReview(input);
      res.status(201).json(data);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  app.get(api.printing.getTopReviews.path, async (req, res) => {
    try {
      const data = await storage.getTopReviews();
      res.json(data);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch top reviews" });
    }
  });

  return httpServer;
}
