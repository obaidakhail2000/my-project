import { db } from "./db";
import {
  settings, tables, reviews, customers, campaigns, notifications,
  type Settings, type Table, type Review, type Customer, type Campaign, type Notification,
  type InsertSettings, type InsertTable, type InsertReview,
  type DashboardData, type DashboardStats, type KeywordInsights, type ReviewTrend, type RatingDistribution,
} from "@shared/schema";
import { eq, desc, gte, sql } from "drizzle-orm";

export interface IStorage {
  getSettings(): Promise<Settings>;
  updateSettings(updates: Partial<InsertSettings>): Promise<Settings>;

  getTables(): Promise<Table[]>;
  createTable(table: InsertTable): Promise<Table>;
  deleteTable(id: number): Promise<void>;

  getReviews(): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  updateReviewReply(id: number, reply: string): Promise<Review>;
  getTopReviews(): Promise<Review[]>;

  getNotifications(): Promise<Notification[]>;
  createNotification(message: string, reviewId?: number): Promise<Notification>;
  markAllNotificationsRead(): Promise<void>;

  getDashboardData(): Promise<DashboardData>;
}

export class DatabaseStorage implements IStorage {
  async getSettings(): Promise<Settings> {
    const [setting] = await db.select().from(settings).limit(1);
    if (!setting) {
      const [newSetting] = await db.insert(settings).values({ googleReviewUrl: "", restaurantName: "My Restaurant" }).returning();
      return newSetting;
    }
    return setting;
  }

  async updateSettings(updates: Partial<InsertSettings>): Promise<Settings> {
    const current = await this.getSettings();
    const [updated] = await db.update(settings)
      .set(updates)
      .where(eq(settings.id, current.id))
      .returning();
    return updated;
  }

  async getTables(): Promise<Table[]> {
    return await db.select().from(tables);
  }

  async createTable(table: InsertTable): Promise<Table> {
    const [newTable] = await db.insert(tables).values(table).returning();
    return newTable;
  }

  async deleteTable(id: number): Promise<void> {
    await db.delete(tables).where(eq(tables.id, id));
  }

  async getReviews(): Promise<Review[]> {
    return await db.select().from(reviews).orderBy(desc(reviews.createdAt));
  }

  async createReview(review: InsertReview): Promise<Review> {
    let reply: string | null = null;
    if (review.rating === 5) {
      reply = "Thank you for your wonderful review! We're happy you enjoyed your visit and hope to see you again soon.";
    } else if (review.rating === 4) {
      reply = "Thank you for your feedback! We're glad you had a good experience and appreciate your support.";
    } else if (review.rating === 3) {
      reply = "Thank you for your review. We appreciate your feedback and will work to improve your next experience.";
    } else {
      reply = "We're sorry your experience wasn't perfect. Your feedback is important and we will work to improve our service.";
    }

    const [newReview] = await db.insert(reviews).values({ ...review, reply }).returning();

    // Create notification
    const stars = "★".repeat(newReview.rating) + "☆".repeat(5 - newReview.rating);
    const notifMsg = `New ${newReview.rating}-star review received ${stars}${newReview.feedback ? ': "' + newReview.feedback.substring(0, 60) + (newReview.feedback.length > 60 ? '...' : '') + '"' : ''}`;
    await this.createNotification(notifMsg, newReview.id);

    return newReview;
  }

  async updateReviewReply(id: number, reply: string): Promise<Review> {
    const [updated] = await db.update(reviews)
      .set({ reply })
      .where(eq(reviews.id, id))
      .returning();
    return updated;
  }

  async getTopReviews(): Promise<Review[]> {
    return await db.select()
      .from(reviews)
      .where(gte(reviews.rating, 4))
      .orderBy(desc(reviews.rating), desc(reviews.createdAt))
      .limit(3);
  }

  async getNotifications(): Promise<Notification[]> {
    return await db.select().from(notifications).orderBy(desc(notifications.createdAt)).limit(20);
  }

  async createNotification(message: string, reviewId?: number): Promise<Notification> {
    const [notif] = await db.insert(notifications).values({ message, reviewId: reviewId ?? null, isRead: false }).returning();
    return notif;
  }

  async markAllNotificationsRead(): Promise<void> {
    await db.update(notifications).set({ isRead: true });
  }

  async getDashboardData(): Promise<DashboardData> {
    const allReviews = await this.getReviews();
    const allCustomers = await db.select().from(customers);
    const allCampaigns = await db.select().from(campaigns);

    const totalReviews = allReviews.length;
    const averageRating = totalReviews > 0
      ? allReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
      : 0;
    const positiveCount = allReviews.filter(r => r.rating >= 4).length;
    const positiveRatio = totalReviews > 0 ? Math.round((positiveCount / totalReviews) * 100) : 0;

    const stats: DashboardStats = {
      totalReviews,
      activeCustomers: allCustomers.length,
      campaignsSent: allCampaigns.length,
      averageRating: Number(averageRating.toFixed(1)),
      reputationScore: Number(averageRating.toFixed(1)),
      positiveRatio,
    };

    // Keyword analysis
    const positiveKeywords = ["food", "delicious", "tasty", "amazing", "great", "friendly", "good service", "nice place", "excellent"];
    const negativeKeywords = ["slow", "wait", "waiting", "late", "cold food", "bad service", "rude", "long time", "noisy"];

    const posCount: Record<string, number> = {};
    const negCount: Record<string, number> = {};

    allReviews.forEach(r => {
      if (!r.feedback) return;
      const text = r.feedback.toLowerCase();
      positiveKeywords.forEach(kw => { if (text.includes(kw)) posCount[kw] = (posCount[kw] || 0) + 1; });
      negativeKeywords.forEach(kw => { if (text.includes(kw)) negCount[kw] = (negCount[kw] || 0) + 1; });
    });

    const keywordInsights: KeywordInsights = {
      positive: Object.entries(posCount).map(([keyword, count]) => ({ keyword, count })).sort((a, b) => b.count - a.count).slice(0, 6),
      negative: Object.entries(negCount).map(([keyword, count]) => ({ keyword, count })).sort((a, b) => b.count - a.count).slice(0, 6),
    };

    const suggestions: string[] = [];
    if (negCount["slow"] || negCount["wait"] || negCount["waiting"] || negCount["long time"]) {
      suggestions.push("Reduce wait times — customers have mentioned slow service frequently.");
    }
    if (negCount["cold food"]) {
      suggestions.push("Improve kitchen timing to ensure food is served hot.");
    }
    if (negCount["rude"] || negCount["bad service"]) {
      suggestions.push("Invest in staff hospitality training to improve guest interactions.");
    }
    if (negCount["noisy"]) {
      suggestions.push("Consider acoustics improvements to reduce noise levels.");
    }
    if (suggestions.length === 0 && totalReviews > 0) {
      suggestions.push("Keep it up! No major recurring issues detected in recent feedback.");
    }

    // Trends for last 7 days
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const trends: ReviewTrend[] = days.map((day, index) => {
      const dayReviews = allReviews.filter(r => new Date(r.createdAt).getDay() === index);
      const avgRating = dayReviews.length > 0
        ? dayReviews.reduce((s, r) => s + r.rating, 0) / dayReviews.length
        : 0;
      return { day, count: dayReviews.length, avgRating: Number(avgRating.toFixed(1)) };
    });

    // Rating distribution
    const ratingDistribution: RatingDistribution[] = [5, 4, 3, 2, 1].map(rating => ({
      rating,
      count: allReviews.filter(r => r.rating === rating).length,
    }));

    return { stats, keywordInsights, suggestions, trends, ratingDistribution };
  }
}

export const storage = new DatabaseStorage();
