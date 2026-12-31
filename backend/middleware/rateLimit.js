import { rateLimit } from "express-rate-limit";

// In-memory counters: on Vercel each warm function instance keeps its own,
// which is enough to slow down brute force and scripted abuse of the demo.
const tooMany = (message) => ({ message, code: "TOO_MANY_REQUESTS" });

// Every API route: generous enough for the dashboard's parallel requests.
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: tooMany("Too many requests, please slow down"),
});

// Login: only failed attempts count, so the one-click demo logins are never blocked.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: tooMany("Too many failed login attempts, try again in 15 minutes"),
});
