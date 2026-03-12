import { z } from 'zod';
import { insertReviewSchema, insertSettingsSchema, insertTableSchema, settings, tables, reviews, users } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
};

const settingsShape = z.object({
  id: z.number(),
  restaurantId: z.string().nullable(),
  googleReviewUrl: z.string(),
  restaurantName: z.string(),
});

const tableShape = z.object({
  id: z.number(),
  restaurantId: z.string().nullable(),
  tableNumber: z.string(),
});

const reviewShape = z.object({
  id: z.number(),
  restaurantId: z.string().nullable(),
  tableId: z.number().nullable(),
  rating: z.number(),
  feedback: z.string().nullable(),
  reply: z.string().nullable(),
  createdAt: z.string().or(z.date()),
});

const notificationShape = z.object({
  id: z.number(),
  restaurantId: z.string().nullable(),
  message: z.string(),
  isRead: z.boolean().nullable(),
  reviewId: z.number().nullable(),
  createdAt: z.string().or(z.date()),
});

export const api = {
  auth: {
    me: {
      method: 'GET' as const,
      path: '/api/auth/me' as const,
      responses: {
        200: z.object({ id: z.string(), username: z.string(), restaurantId: z.string() }).nullable(),
      },
    },
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: z.object({ username: z.string().min(1), password: z.string().min(1) }),
      responses: {
        200: z.object({ id: z.string(), username: z.string(), restaurantId: z.string() }),
        401: errorSchemas.unauthorized,
      },
    },
    signup: {
      method: 'POST' as const,
      path: '/api/auth/signup' as const,
      input: z.object({ username: z.string().min(3), password: z.string().min(6) }),
      responses: {
        201: z.object({ id: z.string(), username: z.string(), restaurantId: z.string() }),
        400: errorSchemas.validation,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: { 200: z.object({ message: z.string() }) },
    },
  },
  dashboard: {
    get: {
      method: 'GET' as const,
      path: '/api/dashboard' as const,
      responses: {
        200: z.object({
          stats: z.object({
            totalReviews: z.number(),
            activeCustomers: z.number(),
            campaignsSent: z.number(),
            averageRating: z.number(),
            reputationScore: z.number(),
            positiveRatio: z.number(),
          }),
          keywordInsights: z.object({
            positive: z.array(z.object({ keyword: z.string(), count: z.number() })),
            negative: z.array(z.object({ keyword: z.string(), count: z.number() })),
          }),
          suggestions: z.array(z.string()),
          trends: z.array(z.object({ day: z.string(), count: z.number(), avgRating: z.number() })),
          ratingDistribution: z.array(z.object({ rating: z.number(), count: z.number() })),
        }),
      },
    },
  },
  settings: {
    get: {
      method: 'GET' as const,
      path: '/api/settings' as const,
      responses: { 200: settingsShape },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/settings' as const,
      input: insertSettingsSchema.partial(),
      responses: { 200: settingsShape, 400: errorSchemas.validation },
    },
  },
  tables: {
    list: {
      method: 'GET' as const,
      path: '/api/tables' as const,
      responses: { 200: z.array(tableShape) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/tables' as const,
      input: insertTableSchema,
      responses: { 201: tableShape, 400: errorSchemas.validation },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/tables/:id' as const,
      responses: { 204: z.void(), 404: errorSchemas.notFound },
    },
  },
  reviews: {
    list: {
      method: 'GET' as const,
      path: '/api/reviews' as const,
      responses: { 200: z.array(reviewShape) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/reviews' as const,
      input: insertReviewSchema,
      responses: { 201: reviewShape, 400: errorSchemas.validation },
    },
    updateReply: {
      method: 'PATCH' as const,
      path: '/api/reviews/:id/reply' as const,
      input: z.object({ reply: z.string().min(1) }),
      responses: { 200: reviewShape, 404: errorSchemas.notFound },
    },
  },
  notifications: {
    list: {
      method: 'GET' as const,
      path: '/api/notifications' as const,
      responses: { 200: z.array(notificationShape) },
    },
    markRead: {
      method: 'POST' as const,
      path: '/api/notifications/read-all' as const,
      responses: { 200: z.object({ message: z.string() }) },
    },
  },
  printing: {
    getTopReviews: {
      method: 'GET' as const,
      path: '/api/print/top-reviews' as const,
      responses: { 200: z.array(reviewShape) },
    },
  },
  // Public routes - no auth required
  public: {
    getRestaurantSettings: {
      method: 'GET' as const,
      path: '/api/public/:restaurantId/settings' as const,
      responses: {
        200: z.object({ restaurantName: z.string(), googleReviewUrl: z.string() }),
        404: errorSchemas.notFound,
      },
    },
    createReview: {
      method: 'POST' as const,
      path: '/api/public/:restaurantId/reviews' as const,
      input: insertReviewSchema,
      responses: { 201: reviewShape, 400: errorSchemas.validation, 404: errorSchemas.notFound },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) url = url.replace(`:${key}`, String(value));
    });
  }
  return url;
}

export type DashboardResponse = z.infer<typeof api.dashboard.get.responses[200]>;
export type SettingsResponse = z.infer<typeof api.settings.get.responses[200]>;
export type TableListResponse = z.infer<typeof api.tables.list.responses[200]>;
export type ReviewListResponse = z.infer<typeof api.reviews.list.responses[200]>;
export type ReviewCreateInput = z.infer<typeof api.reviews.create.input>;
export type TableCreateInput = z.infer<typeof api.tables.create.input>;
export type SettingsUpdateInput = z.infer<typeof api.settings.update.input>;
export type AuthUser = z.infer<typeof api.auth.me.responses[200]>;
