import { Request, Response, NextFunction } from "express";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { pool } from "./db";

declare module "express-session" {
  interface SessionData {
    userId: number;
    userEmail: string;
    userName: string | null;
  }
}

const PgSession = connectPgSimple(session);

export const sessionMiddleware = session({
  store: new PgSession({
    pool: pool,
    tableName: "sessions",
    createTableIfMissing: true,
  }),
  secret: process.env.SESSION_SECRET || "magicgallery-secret-key-change-in-production",
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    sameSite: "lax",
  },
});

// With auth disabled, every request is treated as an already-authenticated admin user.
export function requireAuth(_req: Request, _res: Response, next: NextFunction) {
  next();
}

export function getCurrentUser(_req: Request) {
  return {
    id: 1,
    email: "admin@example.com",
    name: "Admin",
  };
}
