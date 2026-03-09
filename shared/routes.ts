import { z } from 'zod';
import { insertReviewSchema, insertSettingsSchema, insertTableSchema, settings, tables, reviews } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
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
          }),
          keywordInsights: z.object({
            positive: z.array(z.object({ keyword: z.string(), count: z.number() })),
            negative: z.array(z.object({ keyword: z.string(), count: z.number() })),
          }),
          suggestions: z.array(z.string()),
          trends: z.array(z.object({ day: z.string(), count: z.number() })),
        }),
      },
    },
  },
  settings: {
    get: {
      method: 'GET' as const,
      path: '/api/settings' as const,
      responses: {
        200: z.custom<typeof settings.$inferSelect>(),
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/settings' as const,
      input: insertSettingsSchema.partial(),
      responses: {
        200: z.custom<typeof settings.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  tables: {
    list: {
      method: 'GET' as const,
      path: '/api/tables' as const,
      responses: {
        200: z.array(z.custom<typeof tables.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/tables' as const,
      input: insertTableSchema,
      responses: {
        201: z.custom<typeof tables.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/tables/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  reviews: {
    list: {
      method: 'GET' as const,
      path: '/api/reviews' as const,
      responses: {
        200: z.array(z.custom<typeof reviews.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/reviews' as const,
      input: insertReviewSchema,
      responses: {
        201: z.custom<typeof reviews.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  printing: {
    getTopReviews: {
      method: 'GET' as const,
      path: '/api/print/top-reviews' as const,
      responses: {
        200: z.array(z.custom<typeof reviews.$inferSelect>()),
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type DashboardResponse = z.infer<typeof api.dashboard.get.responses[200]>;
export type SettingsResponse = z.infer<typeof api.settings.get.responses[200]>;
export type SettingsUpdateInput = z.infer<typeof api.settings.update.input>;
export type TableListResponse = z.infer<typeof api.tables.list.responses[200]>;
export type TableCreateInput = z.infer<typeof api.tables.create.input>;
export type ReviewListResponse = z.infer<typeof api.reviews.list.responses[200]>;
export type ReviewCreateInput = z.infer<typeof api.reviews.create.input>;
