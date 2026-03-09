import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  googleReviewUrl: text("google_review_url").notNull().default(""),
});

export const tables = pgTable("tables", {
  id: serial("id").primaryKey(),
  tableNumber: text("table_number").notNull(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  tableId: integer("table_id").references(() => tables.id),
  rating: integer("rating").notNull(),
  feedback: text("feedback"),
  reply: text("reply"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const campaigns = pgTable("campaigns", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  sentAt: timestamp("sent_at").defaultNow().notNull(),
});

export const insertSettingsSchema = createInsertSchema(settings).omit({ id: true });
export const insertTableSchema = createInsertSchema(tables).omit({ id: true });
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, createdAt: true, reply: true });
export const insertCustomerSchema = createInsertSchema(customers).omit({ id: true, createdAt: true });
export const insertCampaignSchema = createInsertSchema(campaigns).omit({ id: true, sentAt: true });

export type Settings = typeof settings.$inferSelect;
export type Table = typeof tables.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Customer = typeof customers.$inferSelect;
export type Campaign = typeof campaigns.$inferSelect;

export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type InsertTable = z.infer<typeof insertTableSchema>;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type InsertCampaign = z.infer<typeof insertCampaignSchema>;

export type UpdateSettingsRequest = Partial<InsertSettings>;
export type CreateReviewRequest = InsertReview;
export type CreateTableRequest = InsertTable;

export interface DashboardStats {
  totalReviews: number;
  activeCustomers: number;
  campaignsSent: number;
  averageRating: number;
  reputationScore: number;
}

export interface KeywordInsights {
  positive: { keyword: string; count: number }[];
  negative: { keyword: string; count: number }[];
}

export interface ReviewTrend {
  day: string;
  count: number;
}

export interface DashboardData {
  stats: DashboardStats;
  keywordInsights: KeywordInsights;
  suggestions: string[];
  trends: ReviewTrend[];
}
