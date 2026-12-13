import mongoose from "mongoose";

export const CATEGORIES = ["Food", "Rent", "Transport", "Shopping", "Bills", "Health", "Fun"];
const defaultBudgets = { Food: 8000, Rent: 15000, Transport: 3000, Shopping: 5000, Bills: 4000, Health: 2000, Fun: 3000 };

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    budgets: { type: Map, of: Number, default: () => new Map(Object.entries(defaultBudgets)) },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
