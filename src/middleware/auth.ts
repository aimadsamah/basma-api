import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface AdminJwtPayload {
  email: string;
  role: "admin";
}

export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const token = req.cookies?.basma_admin_token as string | undefined;
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    res.status(500).json({ error: "JWT_SECRET is not configured." });
    return;
  }

  if (!token) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }

  try {
    const decoded = jwt.verify(token, secret) as AdminJwtPayload;
    if (decoded.role !== "admin") {
      res.status(403).json({ error: "Admin access required." });
      return;
    }

    req.admin = { email: decoded.email, role: decoded.role };
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired session." });
  }
}
