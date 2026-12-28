const express = require("express");
const router = express.Router();

// Level 1 demo: in-memory records reset whenever the server restarts.
const repairs = [];
let nextId = 1;
const validStatuses = ["pending", "in_progress", "completed"];
const editableFields = ["customerName", "device", "issue", "status"];

router.get("/", (req, res) => {
  res.json({ success: true, count: repairs.length, data: repairs });
});

router.get("/:id", (req, res) => {
  const repair = repairs.find((item) => item.id === Number(req.params.id));
  if (!repair) return res.status(404).json({ success: false, message: "Repair request not found" });
  res.json({ success: true, data: repair });
});

router.post("/", (req, res) => {
  const { customerName, device, issue } = req.body || {};
  if ([customerName, device, issue].some((value) => typeof value !== "string" || !value.trim())) {
    return res.status(400).json({ success: false, message: "customerName, device and issue must be non-empty strings" });
  }

  const repair = {
    id: nextId++,
    customerName: customerName.trim(),
    device: device.trim(),
    issue: issue.trim(),
    status: "pending",
    createdAt: new Date().toISOString()
  };
  repairs.push(repair);
  res.status(201).json({ success: true, message: "Repair request created", data: repair });
});

router.put("/:id", (req, res) => {
  const repair = repairs.find((item) => item.id === Number(req.params.id));
  if (!repair) return res.status(404).json({ success: false, message: "Repair request not found" });

  const updates = req.body;
  if (!updates || typeof updates !== "object" || Array.isArray(updates) ||
      Object.keys(updates).length === 0 || Object.keys(updates).some((key) => !editableFields.includes(key))) {
    return res.status(400).json({ success: false, message: "Provide at least one valid field to update" });
  }
  for (const [key, value] of Object.entries(updates)) {
    if (key === "status" ? !validStatuses.includes(value) : typeof value !== "string" || !value.trim()) {
      return res.status(400).json({ success: false, message: `Invalid value for ${key}` });
    }
  }

  for (const [key, value] of Object.entries(updates)) repair[key] = value.trim();
  res.json({ success: true, message: "Repair request updated", data: repair });
});

router.delete("/:id", (req, res) => {
  const index = repairs.findIndex((item) => item.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ success: false, message: "Repair request not found" });
  repairs.splice(index, 1);
  res.json({ success: true, message: "Repair request deleted" });
});

module.exports = router;
