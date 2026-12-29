const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth");
const repairRoutes = require("./routes/repairs");

const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "16kb" }));

app.get("/", (req, res) => res.json({ success: true, message: "JBRO ServiceHub v2 API", version: "2.0.0" }));
app.use("/api/auth", authRoutes);
app.use("/api/repairs", repairRoutes);
app.use((req, res) => res.status(404).json({ success: false, message: "Endpoint not found" }));
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error)
    return res.status(400).json({ success: false, message: "Invalid JSON" });
  console.error(error);
  res.status(500).json({ success: false, message: "Internal server error" });
});
module.exports = app;
