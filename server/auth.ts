import { createHash, randomBytes } from "crypto";
import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = createHash("sha256").update(password + salt).digest("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const testHash = createHash("sha256").update(password + salt).digest("hex");
  return testHash === hash;
}

export async function getUserByUsername(username: string) {
  const [user] = await db.select().from(users).where(eq(users.username, username));
  return user;
}

export async function createUser(username: string, password: string) {
  const hashedPassword = hashPassword(password);
  const [user] = await db
    .insert(users)
    .values({ username, password: hashedPassword })
    .returning();
  return user;
}

export async function validateUser(username: string, password: string) {
  const user = await getUserByUsername(username);
  if (!user) return null;
  const valid = verifyPassword(password, user.password);
  if (!valid) return null;
  return user;
}

declare module "express-session" {
  interface SessionData {
    userId: string;
    username: string;
  }
}
