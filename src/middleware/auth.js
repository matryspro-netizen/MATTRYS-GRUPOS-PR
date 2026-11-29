const jwt = require("jsonwebtoken");
function requireAuth(req, res, next) {
  const token = req.cookies?.mattrys_token || (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ error: "Faça login para continuar." });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: "Sessão inválida ou expirada." });
  }
}
function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") return res.status(403).json({ error: "Acesso exclusivo da administração." });
  next();
}
module.exports = { requireAuth, requireAdmin };
