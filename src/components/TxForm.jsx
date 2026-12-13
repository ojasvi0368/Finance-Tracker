import { useState } from "react";
import { EXPENSE_CATS, INCOME_CATS } from "../utils";

export default function TxForm({ initial, onSave, onCancel }) {
  const [tx, setTx] = useState(initial || { type: "expense", title: "", amount: "", category: "Food", date: new Date().toISOString().slice(0, 10) });
  const cats = tx.type === "expense" ? EXPENSE_CATS : INCOME_CATS;
  const set = (k, v) => setTx((t) => ({ ...t, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    const amount = Number(tx.amount);
    if (!tx.title.trim() || !(amount > 0)) return;
    onSave({ ...tx, title: tx.title.trim(), amount });
  };

  return (
    <div className="modal" onClick={onCancel}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={submit} className="panel form">
        <h2>{initial ? "Edit transaction" : "New transaction"}</h2>
        <div className="seg">
          {["expense", "income"].map((t) => (
            <button type="button" key={t} className={tx.type === t ? "on" : ""}
              onClick={() => setTx((x) => ({ ...x, type: t, category: t === "expense" ? "Food" : "Salary" }))}>{t}</button>
          ))}
        </div>
        <label>Title<input autoFocus value={tx.title} onChange={(e) => set("title", e.target.value)} /></label>
        <label>Amount (₹)<input type="number" min="1" value={tx.amount} onChange={(e) => set("amount", e.target.value)} /></label>
        <label>Category
          <select value={tx.category} onChange={(e) => set("category", e.target.value)}>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label>Date<input type="date" value={tx.date} onChange={(e) => set("date", e.target.value)} /></label>
        <div className="row-end">
          <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
          <button type="submit">Save</button>
        </div>
      </form>
    </div>
  );
}
