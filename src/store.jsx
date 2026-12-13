import { createContext, useContext, useEffect, useReducer, useRef } from "react";
import { api, token } from "./api";
import { seedTransactions } from "./utils";

const Ctx = createContext(null);
const theme0 = () => localStorage.getItem("finlytics.theme") || "light";

const initial = { status: "loading", user: null, transactions: [], budgets: {}, theme: theme0(), error: "" };

function reducer(s, a) {
  switch (a.type) {
    case "session": return { ...s, status: "ready", user: a.user, budgets: a.user.budgets, transactions: a.transactions, error: "" };
    case "anon": return { ...initial, status: "anon", theme: s.theme };
    case "txAdd": return { ...s, transactions: [a.tx, ...s.transactions] };
    case "txUpdate": return { ...s, transactions: s.transactions.map((t) => (t.id === a.tx.id ? a.tx : t)) };
    case "txDelete": return { ...s, transactions: s.transactions.filter((t) => t.id !== a.id) };
    case "txSet": return { ...s, transactions: a.transactions };
    case "budget": return { ...s, budgets: { ...s.budgets, [a.category]: a.limit } };
    case "theme": return { ...s, theme: s.theme === "light" ? "dark" : "light" };
    case "error": return { ...s, error: a.error };
    default: return s;
  }
}

export function StoreProvider({ children }) {
  const [state, local] = useReducer(reducer, initial);
  const timers = useRef({});

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
    localStorage.setItem("finlytics.theme", state.theme);
  }, [state.theme]);

  const loadSession = async () => {
    const { user } = await api("/auth/me");
    const transactions = await api("/transactions");
    local({ type: "session", user, transactions });
  };

  // On first load: if a token exists, restore the session
  useEffect(() => {
    if (!token.get()) return local({ type: "anon" });
    loadSession().catch(() => { token.clear(); local({ type: "anon" }); });
  }, []);

  const authenticate = async (mode, email, password) => {
    const { token: t } = await api(`/auth/${mode}`, { method: "POST", body: { email, password } });
    token.set(t);
    await loadSession();
  };

  const logout = () => { token.clear(); local({ type: "anon" }); };

  // Same action names as before, but each one now talks to MongoDB through the API
  const dispatch = async (a) => {
    try {
      switch (a.type) {
        case "add": local({ type: "txAdd", tx: await api("/transactions", { method: "POST", body: a.tx }) }); break;
        case "update": local({ type: "txUpdate", tx: await api(`/transactions/${a.tx.id}`, { method: "PUT", body: a.tx }) }); break;
        case "delete": await api(`/transactions/${a.id}`, { method: "DELETE" }); local({ type: "txDelete", id: a.id }); break;
        case "budget": {
          local({ type: "budget", category: a.category, limit: a.limit }); // update UI instantly
          clearTimeout(timers.current[a.category]); // save once typing pauses
          timers.current[a.category] = setTimeout(
            () => api("/budgets", { method: "PUT", body: { category: a.category, limit: a.limit } }).catch((e) => local({ type: "error", error: e.message })),
            500
          );
          break;
        }
        case "reset": {
          await api("/transactions", { method: "DELETE" });
          const rows = seedTransactions().map(({ id, ...rest }) => rest);
          local({ type: "txSet", transactions: await api("/transactions/bulk", { method: "POST", body: rows }) });
          break;
        }
        case "theme": local({ type: "theme" }); break;
        default: break;
      }
    } catch (e) {
      if (e.status === 401) logout();
      local({ type: "error", error: e.message });
    }
  };

  return <Ctx.Provider value={{ state, dispatch, authenticate, logout, clearError: () => local({ type: "error", error: "" }) }}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
