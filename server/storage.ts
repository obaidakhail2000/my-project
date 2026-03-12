import { db } from "./db";
import {
  settings, tables, reviews, customers, campaigns, notifications,
  type Settings, type Table, type Review, type Customer, type Campaign, type Notification,
  type InsertSettings, type InsertTable, type InsertReview,
  type DashboardData, type DashboardStats, type KeywordInsights, type ReviewTrend, type RatingDistribution,
} from "@shared/schema";
import { eq, desc, gte, and, sql, isNull, or } from "drizzle-orm";

export interface IStorage {
  getSettings(restaurantId: string): Promise<Settings>;
  updateSettings(restaurantId: string, updates: Partial<InsertSettings>): Promise<Settings>;
  getPublicSettings(restaurantId: string): Promise<{ restaurantName: string; googleReviewUrl: string } | null>;

  getTables(restaurantId: string): Promise<Table[]>;
  createTable(restaurantId: string, table: InsertTable): Promise<Table>;
  deleteTable(restaurantId: string, id: number): Promise<void>;

  getReviews(restaurantId: string): Promise<Review[]>;
  createReview(restaurantId: string, review: InsertReview): Promise<Review>;
  createPublicReview(restaurantId: string, review: InsertReview): Promise<Review>;
  updateReviewReply(restaurantId: string, id: number, reply: string): Promise<Review>;
  getTopReviews(restaurantId: string): Promise<Review[]>;

  getNotifications(restaurantId: string): Promise<Notification[]>;
  createNotification(restaurantId: string, message: string, reviewId?: number): Promise<Notification>;
  markAllNotificationsRead(restaurantId: string): Promise<void>;

  getDashboardData(restaurantId: string): Promise<DashboardData>;
}

export class DatabaseStorage implements IStorage {
  async getSettings(restaurantId: string): Promise<Settings> {
    const [setting] = await db.select().from(settings)
      .where(eq(settings.restaurantId, restaurantId))
      .limit(1);
    if (!setting) {
      const [newSetting] = await db.insert(settings)
        .values({ restaurantId, googleReviewUrl: "", restaurantName: "My Restaurant" })
        .returning();
      return newSetting;
    }
    return setting;
  }

  async getPublicSettings(restaurantId: string): Promise<{ restaurantName: string; googleReviewUrl: string } | null> {
    const [setting] = await db.select().from(settings)
      .where(eq(settings.restaurantId, restaurantId))
      .limit(1);
    if (!setting) return null;
    return { restaurantName: setting.restaurantName, googleReviewUrl: setting.googleReviewUrl };
  }

  async updateSettings(restaurantId: string, updates: Partial<InsertSettings>): Promise<Settings> {
    const current = await this.getSettings(restaurantId);
    const [updated] = await db.update(settings)
      .set(updates)
      .where(eq(settings.id, current.id))
      .returning();
    return updated;
  }

  async getTables(restaurantId: string): Promise<Table[]> {
    return await db.select().from(tables).where(eq(tables.restaurantId, restaurantId));
  }

  async createTable(restaurantId: string, table: InsertTable): Promise<Table> {
    const [newTable] = await db.insert(tables).values({ ...table, restaurantId }).returning();
    return newTable;
  }

  async deleteTable(restaurantId: string, id: number): Promise<void> {
    await db.delete(tables)
      .where(and(eq(tables.id, id), eq(tables.restaurantId, restaurantId)));
  }

  async getReviews(restaurantId: string): Promise<Review[]> {
    return await db.select().from(reviews)
      .where(eq(reviews.restaurantId, restaurantId))
      .orderBy(desc(reviews.createdAt));
  }

  private _buildAutoReply(rating: number): string {
    if (rating === 5) return "Thank you for the wonderful 5-star review! We're thrilled you had a great experience and hope to see you again soon.";
    if (rating === 4) return "Thank you for the positive feedback! We're glad you enjoyed your visit and appreciate your support.";
    if (rating === 3) return "Thank you for your honest review. We appreciate your feedback and will work to improve your next experience.";
    return "We're sorry your experience wasn't perfect. Your feedback is very important to us and we will work hard to improve.";
  }

  async createReview(restaurantId: string, review: InsertReview): Promise<Review> {
    const reply = this._buildAutoReply(review.rating);
    const [newReview] = await db.insert(reviews)
      .values({ ...review, restaurantId, reply })
      .returning();
    const stars = "★".repeat(newReview.rating) + "☆".repeat(5 - newReview.rating);
    const msg = `New ${newReview.rating}-star review ${stars}${newReview.feedback ? ': "' + newReview.feedback.substring(0, 60) + (newReview.feedback.length > 60 ? '...' : '') + '"' : ''}`;
    await this.createNotification(restaurantId, msg, newReview.id);
    return newReview;
  }

  async createPublicReview(restaurantId: string, review: InsertReview): Promise<Review> {
    // Same as createReview but called from public endpoint
    return this.createReview(restaurantId, review);
  }

  async updateReviewReply(restaurantId: string, id: number, reply: string): Promise<Review> {
    const [updated] = await db.update(reviews)
      .set({ reply })
      .where(and(eq(reviews.id, id), eq(reviews.restaurantId, restaurantId)))
      .returning();
    return updated;
  }

  async getTopReviews(restaurantId: string): Promise<Review[]> {
    return await db.select().from(reviews)
      .where(and(eq(reviews.restaurantId, restaurantId), gte(reviews.rating, 4)))
      .orderBy(desc(reviews.rating), desc(reviews.createdAt))
      .limit(3);
  }

  async getNotifications(restaurantId: string): Promise<Notification[]> {
    return await db.select().from(notifications)
      .where(eq(notifications.restaurantId, restaurantId))
      .orderBy(desc(notifications.createdAt))
      .limit(20);
  }

  async createNotification(restaurantId: string, message: string, reviewId?: number): Promise<Notification> {
    const [notif] = await db.insert(notifications)
      .values({ restaurantId, message, reviewId: reviewId ?? null, isRead: false })
      .returning();
    return notif;
  }

  async markAllNotificationsRead(restaurantId: string): Promise<void> {
    await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.restaurantId, restaurantId));
  }

  async getDashboardData(restaurantId: string): Promise<DashboardData> {
    const allReviews = await this.getReviews(restaurantId);
    const allCustomers = await db.select().from(customers).where(eq(customers.restaurantId, restaurantId));
    const allCampaigns = await db.select().from(campaigns).where(eq(campaigns.restaurantId, restaurantId));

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

    const positiveKeywords = ["food", "delicious", "tasty", "amazing", "great", "friendly", "good service", "nice place", "excellent", "perfect", "outstanding"];
    const negativeKeywords = ["slow", "wait", "waiting", "late", "cold food", "bad service", "rude", "long time", "noisy", "disappointing", "terrible"];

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
    if (totalReviews === 0) {
      suggestions.push("No reviews yet. Share your table QR codes with customers to start collecting feedback.");
    }

    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const trends: ReviewTrend[] = days.map((day, index) => {
      const dayReviews = allReviews.filter(r => new Date(r.createdAt).getDay() === index);
      const avgRating = dayReviews.length > 0
        ? dayReviews.reduce((s, r) => s + r.rating, 0) / dayReviews.length
        : 0;
      return { day, count: dayReviews.length, avgRating: Number(avgRating.toFixed(1)) };
    });

    const ratingDistribution: RatingDistribution[] = [5, 4, 3, 2, 1].map(rating => ({
      rating,
      count: allReviews.filter(r => r.rating === rating).length,
    }));

    return { stats, keywordInsights, suggestions, trends, ratingDistribution };
  }
}

export const storage = new DatabaseStorage();
