import { lazy, Suspense } from "react";
import { HashRouter, NavLink, Route, Routes } from "react-router-dom";
import { StoreProvider, useStore } from "./store";
import Login from "./pages/Login";

// Pages are code-split: each loads only when first visited
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Transactions = lazy(() => import("./pages/Transactions"));
const Budgets = lazy(() => import("./pages/Budgets"));

function Shell() {
  const { state, dispatch, logout, clearError } = useStore();
  return (
    <div className="shell">
      <aside>
        <h1>Finlytics</h1>
        <nav>
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/transactions">Transactions</NavLink>
          <NavLink to="/budgets">Budgets</NavLink>
        </nav>
        <div className="side-foot">
          <p className="muted who" title={state.user.email}>{state.user.email}</p>
          <button className="ghost" onClick={() => dispatch({ type: "theme" })}>
            {state.theme === "light" ? "Dark mode" : "Light mode"}
          </button>
          <button className="ghost" onClick={() => window.confirm("This replaces ALL your transactions with demo data. Continue?") && dispatch({ type: "reset" })}>
            Load demo data
          </button>
          <button className="ghost" onClick={logout}>Log out</button>
        </div>
      </aside>
      <main>
        {state.error && <p className="banner" role="alert" onClick={clearError}>{state.error} (click to dismiss)</p>}
        <Suspense fallback={<p className="muted">Loading…</p>}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/budgets" element={<Budgets />} />
            <Route path="*" element={<p>Page not found.</p>} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}

// HashRouter = works on any static host with no redirect rules
function Gate() {
  const { state } = useStore();
  if (state.status === "loading") return <p className="muted center">Loading…</p>;
  if (state.status === "anon") return <Login />;
  return <HashRouter><Shell /></HashRouter>;
}

export default function App() {
  return <StoreProvider><Gate /></StoreProvider>;
}
