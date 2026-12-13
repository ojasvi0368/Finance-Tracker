import { useMemo } from "react";
import { useStore } from "../store";
import { Bars, Donut } from "../components/Charts";
import { lastMonths, money, monthKey, spendByCategory, thisMonth, totals } from "../utils";

export default function Dashboard() {
  const { state } = useStore();
  const list = state.transactions;
  const month = useMemo(() => list.filter((t) => monthKey(t.date) === thisMonth()), [list]);
  const { income, expense, balance, rate } = totals(month);
  const recent = [...list].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  return (
    <>
      <h2>Dashboard <span className="muted">· this month</span></h2>
      <section className="stats">
        <div className="panel"><p>Income</p><b className="good">{money(income)}</b></div>
        <div className="panel"><p>Expenses</p><b className="bad">{money(expense)}</b></div>
        <div className="panel"><p>Balance</p><b>{money(balance)}</b></div>
        <div className="panel"><p>Savings rate</p><b>{rate}%</b></div>
      </section>
      <section className="grid2">
        <div className="panel"><h3>Spending by category</h3><Donut data={spendByCategory(month)} /></div>
        <div className="panel">
          <h3>Last 6 months</h3>
          <Bars data={lastMonths(list)} />
          <p className="legend"><i className="gdot" /> Income <i className="rdot" /> Expenses</p>
        </div>
      </section>
      <div className="panel">
        <h3>Recent activity</h3>
        {recent.map((t) => (
          <div className="line" key={t.id}>
            <span>{t.title}<small className="muted"> · {t.category} · {t.date}</small></span>
            <b className={t.type === "income" ? "good" : "bad"}>{t.type === "income" ? "+" : "−"}{money(t.amount)}</b>
          </div>
        ))}
      </div>
    </>
  );
}
