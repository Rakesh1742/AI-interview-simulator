require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const questionRoutes = require("./routes/questions");
const analyzeRoutes = require("./routes/analyze");
const reportRoutes = require("./routes/report");

const app = express();
const PORT = process.env.PORT || 5000;

app.disable("x-powered-by");
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/api", questionRoutes);
app.use("/api", analyzeRoutes);
app.use("/api", reportRoutes);

app.use(express.static(path.join(__dirname, "..", "frontend")));

app.get("/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 MockRoom backend running on http://localhost:${PORT}`);
});
