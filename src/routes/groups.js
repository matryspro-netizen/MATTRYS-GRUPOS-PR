const router = require("express").Router();
const { getStore } = require("../services/raven");
const { requireAuth } = require("../middleware/auth");
const { cleanText, validInvite } = require("../utils/validation");

router.get("/", async (req, res, next) => {
  try {
    const session = getStore().openSession();
    let query = session.query({ collection: "Groups" }).whereEquals("status", "approved");
    const category = cleanText(req.query.category, 50);
    if (category) query = query.whereEquals("category", category);
    const groups = await query.take(100).all(); session.dispose();
    const search = cleanText(req.query.search, 80).toLowerCase();
    res.json(groups.filter(g => !search || `${g.name} ${g.description} ${(g.tags || []).join(" ")}`.toLowerCase().includes(search))
      .map(({ inviteUrl, ...g }) => ({ ...g, inviteUrl })));
  } catch (e) { next(e); }
});
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const name = cleanText(req.body.name, 80), description = cleanText(req.body.description, 500);
    const category = cleanText(req.body.category, 50), inviteUrl = String(req.body.inviteUrl || "").trim();
    const tags = Array.isArray(req.body.tags) ? req.body.tags.slice(0, 8).map(t => cleanText(t, 24)).filter(Boolean) : [];
    if (name.length < 3 || description.length < 10 || !category || !validInvite(inviteUrl))
      return res.status(400).json({ error: "Preencha nome, descrição, categoria e um link HTTPS válido de convite do WhatsApp." });
    const group = { name, description, category, tags, inviteUrl, ownerId: req.user.id, status: "pending", createdAt: new Date().toISOString() };
    const session = getStore().openSession();
    await session.store(group, `groups/${require("crypto").randomUUID()}`);
    await session.saveChanges(); session.dispose();
    res.status(201).json({ message: "Grupo enviado para aprovação da administração." });
  } catch (e) { next(e); }
});
module.exports = router;
