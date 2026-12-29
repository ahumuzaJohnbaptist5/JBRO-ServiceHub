const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../db");
const { requireAuth } = require("../auth");

const router = express.Router();
const publicUser = { id: true, name: true, email: true, role: true };

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (typeof name !== "string" || !name.trim() || name.trim().length > 120 ||
        normalizedEmail.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
        typeof password !== "string" || password.length < 12 || password.length > 72) {
      return res.status(400).json({ success: false, message: "Provide a name, valid email, and password of 12–72 characters" });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { name: name.trim(), email: normalizedEmail, passwordHash, role: "CUSTOMER" },
      select: publicUser
    });
    res.status(201).json({ success: true, data: user });
  } catch (error) {
    if (error.code === "P2002") return res.status(409).json({ success: false, message: "Email already registered" });
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }
    const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!valid) return res.status(401).json({ success: false, message: "Invalid credentials" });
    const token = jwt.sign({}, process.env.JWT_SECRET, {
      subject: String(user.id), issuer: "jbro-servicehub", algorithm: "HS256", expiresIn: "1h"
    });
    res.json({ success: true, data: { token, tokenType: "Bearer", expiresIn: 3600,
      user: { id: user.id, name: user.name, email: user.email, role: user.role } } });
  } catch (error) { next(error); }
});

router.get("/me", requireAuth, (req, res) => res.json({ success: true, data: req.user }));

module.exports = router;
