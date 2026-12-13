import { useStore } from "../store";
import { COLORS, EXPENSE_CATS, money, monthKey, spendByCategory, thisMonth } from "../utils";

export default function Budgets() {
  const { state, dispatch } = useStore();
  const spent = Object.fromEntries(
    spendByCategory(state.transactions.filter((t) => monthKey(t.date) === thisMonth())).map((d) => [d.name, d.value])
  );

  return (
    <>
      <h2>Budgets <span className="muted">· this month</span></h2>
      <div className="panel">
        {EXPENSE_CATS.map((c) => {
          const limit = state.budgets[c] || 0;
          const used = spent[c] || 0;
          const pct = limit ? Math.min(100, Math.round((used / limit) * 100)) : 0;
          const status = used > limit ? "over" : pct >= 80 ? "warn" : "ok";
          return (
            <div className="budget" key={c}>
              <div className="row-between">
                <b><i className="dot" style={{ background: COLORS[c] }} />{c}</b>
                <label className="inline">Limit ₹
                  <input type="number" min="0" value={limit}
                    onChange={(e) => dispatch({ type: "budget", category: c, limit: Number(e.target.value) })} />
                </label>
              </div>
              <div className="meter"><div className={status} style={{ width: `${pct}%` }} /></div>
              <small className={status === "over" ? "bad" : "muted"}>
                {money(used)} of {money(limit)} {status === "over" && `· over by ${money(used - limit)}`}
                {status === "warn" && "· close to the limit"}
              </small>
            </div>
          );
        })}
      </div>
    </>
  );
}
