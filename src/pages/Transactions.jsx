import { useMemo, useState } from "react";
import { useStore } from "../store";
import TxForm from "../components/TxForm";
import { EXPENSE_CATS, INCOME_CATS, exportCsv, money, monthKey } from "../utils";

export default function Transactions() {
  const { state, dispatch } = useStore();
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const [cat, setCat] = useState("all");
  const [month, setMonth] = useState("all");
  const [sort, setSort] = useState("date-desc");
  const [editing, setEditing] = useState(null); // null | "new" | transaction

  const months = [...new Set(state.transactions.map((t) => monthKey(t.date)))].sort().reverse();

  const rows = useMemo(() => {
    const r = state.transactions.filter((t) =>
      t.title.toLowerCase().includes(q.toLowerCase()) &&
      (type === "all" || t.type === type) &&
      (cat === "all" || t.category === cat) &&
      (month === "all" || monthKey(t.date) === month));
    const [key, dir] = sort.split("-");
    r.sort((a, b) => (key === "date" ? a.date.localeCompare(b.date) : a.amount - b.amount) * (dir === "asc" ? 1 : -1));
    return r;
  }, [state.transactions, q, type, cat, month, sort]);

  const save = (tx) => {
    dispatch(editing === "new" ? { type: "add", tx } : { type: "update", tx });
    setEditing(null);
  };

  return (
    <>
      <div className="row-between">
        <h2>Transactions <span className="muted">· {rows.length}</span></h2>
        <div className="row-end">
          <button className="ghost" onClick={() => exportCsv(rows)}>Export CSV</button>
          <button onClick={() => setEditing("new")}>+ Add</button>
        </div>
      </div>
      <div className="filters">
        <input type="search" placeholder="Search" aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Type" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">All types</option><option value="income">Income</option><option value="expense">Expense</option>
        </select>
        <select aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">All categories</option>
          {[...EXPENSE_CATS, ...INCOME_CATS].map((c) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Month" value={month} onChange={(e) => setMonth(e.target.value)}>
          <option value="all">All months</option>{months.map((m) => <option key={m}>{m}</option>)}
        </select>
        <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="date-desc">Newest first</option><option value="date-asc">Oldest first</option>
          <option value="amount-desc">Largest amount</option><option value="amount-asc">Smallest amount</option>
        </select>
      </div>
      <div className="panel">
        {rows.length === 0 && <p className="muted">No transactions match.</p>}
        {rows.map((t) => (
          <div className="line" key={t.id}>
            <span>{t.title}<small className="muted"> · {t.category} · {t.date}</small></span>
            <span className="row-end">
              <b className={t.type === "income" ? "good" : "bad"}>{t.type === "income" ? "+" : "−"}{money(t.amount)}</b>
              <button className="ghost sm" onClick={() => setEditing(t)}>Edit</button>
              <button className="ghost sm bad" onClick={() => dispatch({ type: "delete", id: t.id })}>Delete</button>
            </span>
          </div>
        ))}
      </div>
      {editing && <TxForm initial={editing === "new" ? null : editing} onSave={save} onCancel={() => setEditing(null)} />}
    </>
  );
}
