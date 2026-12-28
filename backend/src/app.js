const express = require("express");
const cors = require("cors");
const repairRoutes = require("./routes/repairs");

const app = express();
app.use(cors());
app.use(express.json({ limit: "16kb" }));

app.get("/", (req, res) => {
  res.json({ success: true, message: "Welcome to JBRO ServiceHub API", version: "1.0.0" });
});

app.use("/api/repairs", repairRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Endpoint not found" });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ success: false, message: "Invalid JSON request body" });
  }
  console.error(err);
  res.status(500).json({ success: false, message: "Internal server error" });
});

module.exports = app;
