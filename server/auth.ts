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
  proxy: true,
  cookie: {
    secure: process.env.COOKIE_SECURE === "true",
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    sameSite: "lax",
  },
});

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (process.env.DISABLE_AUTH === "true") {
    return next();
  }
  if (!req.session.userId) {
    return res.status(401).json({ error: "Authentication required" });
  }
  next();
}

export function getCurrentUser(req: Request) {
  if (!req.session.userId) {
    return null;
  }
  return {
    id: req.session.userId,
    email: req.session.userEmail,
    name: req.session.userName,
  };
}
