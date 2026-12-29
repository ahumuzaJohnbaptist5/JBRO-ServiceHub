const express = require("express");
const prisma = require("../db");
const { requireAuth, requireRole } = require("../auth");

const router = express.Router();
const statuses = ["pending", "in_progress", "completed"];
const stringFields = ["customerName", "device", "issue"];
const maxLength = { customerName: 120, device: 150, issue: 500 };

router.use(requireAuth);

function numericId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function canAccess(user, repair) {
  return user.role !== "CUSTOMER" || repair.ownerId === user.id;
}

function validateFields(body, create = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const keys = Object.keys(body);
  if (!keys.length || keys.some((key) => ![...stringFields, "status"].includes(key))) return null;
  if (create && stringFields.some((key) => !keys.includes(key))) return null;
  const data = {};
  for (const key of keys) {
    const value = body[key];
    if (key === "status") {
      if (!statuses.includes(value)) return null;
      data.status = value;
    } else {
      if (typeof value !== "string" || !value.trim() || value.trim().length > maxLength[key]) return null;
      data[key] = value.trim();
    }
  }
  return data;
}

router.get("/", async (req, res, next) => {
  try {
    const where = req.user.role === "CUSTOMER" ? { ownerId: req.user.id } : {};
    const data = await prisma.repair.findMany({ where, orderBy: { createdAt: "desc" }, take: 200 });
    res.json({ success: true, count: data.length, data });
  } catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const id = numericId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: "Invalid repair ID" });
    const repair = await prisma.repair.findUnique({ where: { id } });
    if (!repair || !canAccess(req.user, repair)) return res.status(404).json({ success: false, message: "Repair not found" });
    res.json({ success: true, data: repair });
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const data = validateFields(req.body, true);
    if (!data || ("status" in data && data.status !== "pending")) {
      return res.status(400).json({ success: false, message: "Provide customerName, device, issue; new repairs begin as pending" });
    }
    const repair = await prisma.repair.create({ data: {
      customerName: data.customerName, device: data.device, issue: data.issue, ownerId: req.user.id
    } });
    res.status(201).json({ success: true, data: repair });
  } catch (error) { next(error); }
});

router.put("/:id", requireRole("TECHNICIAN", "ADMIN"), async (req, res, next) => {
  try {
    const id = numericId(req.params.id);
    const data = validateFields(req.body);
    if (!id || !data) return res.status(400).json({ success: false, message: "Invalid ID or update fields" });
    const repair = await prisma.repair.update({ where: { id }, data });
    res.json({ success: true, data: repair });
  } catch (error) {
    if (error.code === "P2025") return res.status(404).json({ success: false, message: "Repair not found" });
    next(error);
  }
});

router.delete("/:id", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const id = numericId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: "Invalid repair ID" });
    await prisma.repair.delete({ where: { id } });
    res.json({ success: true, message: "Repair deleted" });
  } catch (error) {
    if (error.code === "P2025") return res.status(404).json({ success: false, message: "Repair not found" });
    next(error);
  }
});

module.exports = router;
