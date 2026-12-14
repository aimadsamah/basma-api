import { Router } from "express";
import jwt from "jsonwebtoken";
import { requireAdmin } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { loginSchema } from "../schemas/auth.schema.js";

const router = Router();

const COOKIE_NAME = "basma_admin_token";

function getCookieOptions() {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    sameSite: (isProduction ? "none" : "lax") as "none" | "lax",
    secure: isProduction,
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 jours
  };
}

// Public : connexion admin
router.post("/login", validateBody(loginSchema), (req, res) => {
  const { email, password } = req.body as { email: string; password: string };

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const jwtSecret = process.env.JWT_SECRET;

  if (!adminEmail || !adminPassword || !jwtSecret) {
    res
      .status(500)
      .json({ error: "Admin auth environment variables missing." });
    return;
  }

  const normalizedEmail = email.toLowerCase();
  if (
    normalizedEmail !== adminEmail.toLowerCase() ||
    password !== adminPassword
  ) {
    res.status(401).json({ error: "Invalid credentials." });
    return;
  }

  const token = jwt.sign(
    { email: adminEmail.toLowerCase(), role: "admin" },
    jwtSecret,
    { expiresIn: "7d" },
  );

  res.cookie(COOKIE_NAME, token, getCookieOptions());
  res.json({
    ok: true,
    admin: { email: adminEmail.toLowerCase(), role: "admin" },
  });
});

// Admin : déconnexion
router.post("/logout", (_req, res) => {
  const { maxAge: _maxAge, ...clearOptions } = getCookieOptions();
  res.clearCookie(COOKIE_NAME, clearOptions);
  res.json({ ok: true });
});

// Admin : vérifier la session active
router.get("/me", requireAdmin, (req, res) => {
  res.json({ authenticated: true, admin: req.admin });
});

export default router;
