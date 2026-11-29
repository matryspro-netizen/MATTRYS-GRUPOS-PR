require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const path = require("path");
const { connectToRaven } = require("./services/raven");
const authRoutes = require("./routes/auth");
const groupRoutes = require("./routes/groups");
const adminRoutes = require("./routes/admin");

const app = express();
app.disable("x-powered-by");
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "30kb" }));
app.use(cookieParser());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 180, standardHeaders: true, legacyHeaders: false }));
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/api/health", (_req, res) => res.json({ status: "online", app: "MATTRYS GRUPOS PRO" }));
app.use("/api/auth", authRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/admin", adminRoutes);

app.use((err, _req, res, _next) => {
  console.error("[ERRO]", err.message);
  res.status(err.status || 500).json({ error: err.status ? err.message : "Erro interno do servidor." });
});

const port = Number(process.env.PORT || 3000);
connectToRaven()
  .then(() => app.listen(port, () => console.log(`MATTRYS GRUPOS PRO online: http://localhost:${port}`)))
  .catch((err) => {
    console.error("Não foi possível conectar ao RavenDB:", err.message);
    console.error("Confira RAVEN_URL, RAVEN_DATABASE e o certificado no arquivo .env.");
    process.exit(1);
  });
