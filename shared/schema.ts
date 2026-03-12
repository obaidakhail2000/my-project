import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// restaurantId = users.id (one restaurant per account)
export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  restaurantId: text("restaurant_id").references(() => users.id),
  googleReviewUrl: text("google_review_url").notNull().default(""),
  restaurantName: text("restaurant_name").notNull().default("My Restaurant"),
});

export const tables = pgTable("tables", {
  id: serial("id").primaryKey(),
  restaurantId: text("restaurant_id").references(() => users.id),
  tableNumber: text("table_number").notNull(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  restaurantId: text("restaurant_id").references(() => users.id),
  tableId: integer("table_id").references(() => tables.id),
  rating: integer("rating").notNull(),
  feedback: text("feedback"),
  reply: text("reply"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  restaurantId: text("restaurant_id").references(() => users.id),
  name: text("name").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const campaigns = pgTable("campaigns", {
  id: serial("id").primaryKey(),
  restaurantId: text("restaurant_id").references(() => users.id),
  name: text("name").notNull(),
  sentAt: timestamp("sent_at").defaultNow().notNull(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  restaurantId: text("restaurant_id").references(() => users.id),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  reviewId: integer("review_id").references(() => reviews.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({ username: true, password: true });
export const insertSettingsSchema = createInsertSchema(settings).omit({ id: true, restaurantId: true });
export const insertTableSchema = createInsertSchema(tables).omit({ id: true, restaurantId: true });
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, restaurantId: true, createdAt: true, reply: true });
export const insertCustomerSchema = createInsertSchema(customers).omit({ id: true, restaurantId: true, createdAt: true });
export const insertCampaignSchema = createInsertSchema(campaigns).omit({ id: true, restaurantId: true, sentAt: true });
export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, restaurantId: true, createdAt: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Settings = typeof settings.$inferSelect;
export type Table = typeof tables.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Customer = typeof customers.$inferSelect;
export type Campaign = typeof campaigns.$inferSelect;
export type Notification = typeof notifications.$inferSelect;

export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type InsertTable = z.infer<typeof insertTableSchema>;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type InsertCampaign = z.infer<typeof insertCampaignSchema>;

// Request/Response types
export type UpdateSettingsRequest = Partial<InsertSettings>;
export type CreateReviewRequest = InsertReview;
export type CreateTableRequest = InsertTable;
export type UpdateReplyRequest = { reply: string };

export interface DashboardStats {
  totalReviews: number;
  activeCustomers: number;
  campaignsSent: number;
  averageRating: number;
  reputationScore: number;
  positiveRatio: number;
}

export interface KeywordInsights {
  positive: { keyword: string; count: number }[];
  negative: { keyword: string; count: number }[];
}

export interface ReviewTrend {
  day: string;
  count: number;
  avgRating: number;
}

export interface RatingDistribution {
  rating: number;
  count: number;
}

export interface DashboardData {
  stats: DashboardStats;
  keywordInsights: KeywordInsights;
  suggestions: string[];
  trends: ReviewTrend[];
  ratingDistribution: RatingDistribution[];
}
