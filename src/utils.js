export const EXPENSE_CATS = ["Food", "Rent", "Transport", "Shopping", "Bills", "Health", "Fun"];
export const INCOME_CATS = ["Salary", "Freelance", "Other"];
export const COLORS = {
  Food: "#f97316", Rent: "#6366f1", Transport: "#06b6d4", Shopping: "#ec4899",
  Bills: "#eab308", Health: "#10b981", Fun: "#a855f7",
};

export const money = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export const monthKey = (d) => d.slice(0, 7);
export const thisMonth = () => new Date().toISOString().slice(0, 7);
const isoDaysAgo = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);

export const DEFAULT_BUDGETS = { Food: 8000, Rent: 15000, Transport: 3000, Shopping: 5000, Bills: 4000, Health: 2000, Fun: 3000 };

export function seedTransactions() {
  const rows = [
    ["income", "Salary", "Monthly salary", 60000, 3], ["expense", "Rent", "House rent", 15000, 4],
    ["expense", "Food", "Groceries", 2400, 2], ["expense", "Transport", "Metro card recharge", 800, 5],
    ["expense", "Fun", "Movie night", 650, 7], ["expense", "Bills", "Electricity", 1800, 9],
    ["income", "Freelance", "Website project", 12000, 12], ["expense", "Shopping", "Headphones", 3200, 15],
    ["expense", "Food", "Dinner out", 1200, 18], ["income", "Salary", "Monthly salary", 60000, 33],
    ["expense", "Rent", "House rent", 15000, 34], ["expense", "Food", "Groceries", 6100, 40],
    ["expense", "Health", "Pharmacy", 900, 45], ["income", "Salary", "Monthly salary", 60000, 63],
    ["expense", "Rent", "House rent", 15000, 64], ["expense", "Bills", "Internet", 1100, 70],
    ["expense", "Shopping", "Clothes", 4200, 75], ["income", "Salary", "Monthly salary", 60000, 93],
    ["expense", "Rent", "House rent", 15000, 94], ["expense", "Fun", "Trip", 7000, 100],
  ];
  return rows.map(([type, category, title, amount, ago], i) => ({
    id: "seed" + i, type, category, title, amount, date: isoDaysAgo(ago),
  }));
}

export function totals(list) {
  const income = list.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = list.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  return { income, expense, balance: income - expense, rate: income ? Math.round(((income - expense) / income) * 100) : 0 };
}

export function spendByCategory(list) {
  const map = {};
  list.filter((t) => t.type === "expense").forEach((t) => (map[t.category] = (map[t.category] || 0) + t.amount));
  return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

export function lastMonths(list, count = 6) {
  const out = [];
  const d = new Date();
  d.setDate(1);
  for (let i = count - 1; i >= 0; i--) {
    const m = new Date(d.getFullYear(), d.getMonth() - i, 1);
    const key = `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}`;
    const { income, expense } = totals(list.filter((t) => monthKey(t.date) === key));
    out.push({ key, label: m.toLocaleDateString(undefined, { month: "short" }), income, expense });
  }
  return out;
}

export function exportCsv(list) {
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = ["Date,Type,Category,Title,Amount", ...list.map((t) => [t.date, t.type, t.category, esc(t.title), t.amount].join(","))];
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "transactions.csv" });
  a.click();
  URL.revokeObjectURL(url);
}
