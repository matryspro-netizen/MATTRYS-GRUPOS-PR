const router = require("express").Router();
const argon2 = require("argon2");
const jwt = require("jsonwebtoken");
const { getStore } = require("../services/raven");
const { cleanText, validEmail } = require("../utils/validation");
const { requireAuth } = require("../middleware/auth");

router.post("/register", async (req, res, next) => {
  try {
    const name = cleanText(req.body.name, 60);
    const email = cleanText(req.body.email, 120).toLowerCase();
    const password = req.body.password;
    if (name.length < 2 || !validEmail(email) || typeof password !== "string" || password.length < 10)
      return res.status(400).json({ error: "Informe nome, e-mail válido e senha com pelo menos 10 caracteres." });
    const session = getStore().openSession();
    const existing = await session.query({ collection: "Users" }).whereEquals("email", email).firstOrNull();
    if (existing) { session.dispose(); return res.status(409).json({ error: "Este e-mail já está cadastrado." }); }
    const isBootstrap = email === (process.env.BOOTSTRAP_ADMIN_EMAIL || "").toLowerCase();
    const user = {
      name, email, passwordHash: await argon2.hash(password, { type: argon2.argon2id }),
      bio: "", avatarUrl: "", role: isBootstrap ? "admin" : "user",
      createdAt: new Date().toISOString()
    };
    await session.store(user, `users/${cryptoId()}`);
    await session.saveChanges(); session.dispose();
    res.status(201).json({ message: isBootstrap ? "Conta administrativa criada." : "Conta criada. Faça login." });
  } catch (e) { next(e); }
});
router.post("/login", async (req, res, next) => {
  try {
    const email = cleanText(req.body.email, 120).toLowerCase();
    const session = getStore().openSession();
    const user = await session.query({ collection: "Users" }).whereEquals("email", email).firstOrNull();
    session.dispose();
    if (!user || !(await argon2.verify(user.passwordHash, String(req.body.password || ""))))
      return res.status(401).json({ error: "E-mail ou senha incorretos." });
    const token = jwt.sign({ id: user.id, name: user.name, role: user.role }, process.env.JWT_SECRET, { expiresIn: "8h" });
    res.cookie("mattrys_token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", maxAge: 8 * 60 * 60 * 1000 });
    res.json({ user: { name: user.name, role: user.role, bio: user.bio || "" } });
  } catch (e) { next(e); }
});
router.post("/logout", (_req, res) => { res.clearCookie("mattrys_token"); res.json({ message: "Sessão encerrada." }); });
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const session = getStore().openSession();
    const user = await session.load(req.user.id);
    session.dispose();
    if (!user) return res.status(404).json({ error: "Usuário não encontrado." });
    res.json({ name: user.name, email: user.email, bio: user.bio || "", role: user.role });
  } catch (e) { next(e); }
});
function cryptoId() { return require("crypto").randomUUID(); }
module.exports = router;
