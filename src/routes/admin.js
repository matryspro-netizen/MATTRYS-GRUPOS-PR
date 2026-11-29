const router = require("express").Router();
const { getStore } = require("../services/raven");
const { requireAuth, requireAdmin } = require("../middleware/auth");
router.use(requireAuth, requireAdmin);
router.get("/groups", async (_req, res, next) => {
  try {
    const s = getStore().openSession();
    const groups = await s.query({ collection: "Groups" }).orderBy("createdAt").take(200).all();
    s.dispose(); res.json(groups);
  } catch (e) { next(e); }
});
router.patch("/groups/:id", async (req, res, next) => {
  try {
    const status = req.body.status;
    if (!["approved", "rejected"].includes(status)) return res.status(400).json({ error: "Status inválido." });
    const s = getStore().openSession();
    const group = await s.load(req.params.id);
    if (!group) { s.dispose(); return res.status(404).json({ error: "Grupo não encontrado." }); }
    group.status = status; group.reviewedAt = new Date().toISOString(); group.reviewedBy = req.user.id;
    await s.saveChanges(); s.dispose(); res.json({ message: status === "approved" ? "Grupo aprovado." : "Grupo rejeitado." });
  } catch (e) { next(e); }
});
module.exports = router;
