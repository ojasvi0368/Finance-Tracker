import { Router } from "express";
import Transaction from "../models/Transaction.js";
import auth, { wrap } from "../middleware/auth.js";

const router = Router();
router.use(auth); // every route below needs a logged-in user

// Only accept the fields we expect (never trust req.body directly)
const pick = (b) => ({ type: b.type, category: b.category, title: b.title, amount: Number(b.amount), date: b.date });

router.get("/", wrap(async (req, res) => {
  res.json(await Transaction.find({ user: req.userId }).sort({ date: -1, createdAt: -1 }));
}));

router.post("/", wrap(async (req, res) => {
  res.status(201).json(await Transaction.create({ ...pick(req.body), user: req.userId }));
}));

router.post("/bulk", wrap(async (req, res) => {
  if (!Array.isArray(req.body) || req.body.length > 500) return res.status(400).json({ error: "Send an array of up to 500 items" });
  const docs = req.body.map((t) => ({ ...pick(t), user: req.userId }));
  res.status(201).json(await Transaction.insertMany(docs));
}));

router.put("/:id", wrap(async (req, res) => {
  const tx = await Transaction.findOneAndUpdate({ _id: req.params.id, user: req.userId }, pick(req.body), { new: true, runValidators: true });
  if (!tx) return res.status(404).json({ error: "Transaction not found" });
  res.json(tx);
}));

router.delete("/:id", wrap(async (req, res) => {
  const tx = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!tx) return res.status(404).json({ error: "Transaction not found" });
  res.json({ ok: true });
}));

router.delete("/", wrap(async (req, res) => {
  await Transaction.deleteMany({ user: req.userId });
  res.json({ ok: true });
}));

export default router;
