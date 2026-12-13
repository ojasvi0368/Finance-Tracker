import { Router } from "express";
import User, { CATEGORIES } from "../models/User.js";
import auth, { wrap } from "../middleware/auth.js";

const router = Router();
router.use(auth);

router.put("/", wrap(async (req, res) => {
  const { category, limit } = req.body;
  // Whitelist the category: prevents the key from being used to inject Mongo operators
  if (!CATEGORIES.includes(category)) return res.status(400).json({ error: "Unknown category" });
  if (!(Number(limit) >= 0)) return res.status(400).json({ error: "Limit must be 0 or more" });
  await User.updateOne({ _id: req.userId }, { $set: { [`budgets.${category}`]: Number(limit) } });
  res.json({ ok: true });
}));

export default router;
