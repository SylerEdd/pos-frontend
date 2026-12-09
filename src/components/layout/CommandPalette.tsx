import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ClipboardList,
  LayoutDashboard,
  Search,
  Settings,
  BarChart2,
  Wrench,
  UtensilsCrossed,
} from "lucide-react";
import { getAllMenuItems } from "../../api/menuItemApi";
import { getAllTabs } from "../../api/tabApi";
import { useOrder } from "../../context/OrderContext";
import { cn } from "../../lib/cn";

interface MenuItem {
  id: number;
  name: string;
  price: number;
  section: string;
}
interface Tab {
  id: number;
  tableNumber: string;
  tableStatus: string;
  createdAt: string;
}

type Result =
  | { kind: "nav"; label: string; hint: string; to: string; icon: "dashboard" | "order" | "manage" | "reports" | "settings" }
  | { kind: "table"; tab: Tab }
  | { kind: "menu"; item: MenuItem };

const NAV: Array<Extract<Result, { kind: "nav" }>> = [
  { kind: "nav", label: "Dashboard", hint: "Tables & open orders", to: "/dashboard", icon: "dashboard" },
  { kind: "nav", label: "Order", hint: "Current order", to: "/orders", icon: "order" },
  { kind: "nav", label: "Manage", hint: "Menu & tables", to: "/manage", icon: "manage" },
  { kind: "nav", label: "Reports", hint: "Closed orders & revenue", to: "/reports", icon: "reports" },
  { kind: "nav", label: "User settings", hint: "Users & roles", to: "/settings", icon: "settings" },
];

function NavIcon({ icon }: { icon: string }) {
  const cls = "size-4 shrink-0 text-muted";
  switch (icon) {
    case "dashboard":
      return <LayoutDashboard className={cls} />;
    case "order":
      return <ClipboardList className={cls} />;
    case "manage":
      return <Wrench className={cls} />;
    case "reports":
      return <BarChart2 className={cls} />;
    default:
      return <Settings className={cls} />;
  }
}

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { setActiveOrder, activeTab } = useOrder();
  const [query, setQuery] = useState("");
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [selected, setSelected] = useState(0);
  const [menuHint, setMenuHint] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setSelected(0);
    setMenuHint("");
    getAllMenuItems()
      .then((res) => setMenuItems(res.data))
      .catch(() => setMenuItems([]));
    getAllTabs()
      .then((res) => setTabs(res.data))
      .catch(() => setTabs([]));
    // Focus the input when the palette opens.
    const t = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [open ]);

  const results: Result[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return NAV;
    const nav = NAV.filter((n) => n.label.toLowerCase().includes(q));
    const tableResults: Result[] = tabs
      .filter((t) => `table ${t.tableNumber}`.includes(q) || t.tableNumber === q)
      .map((tab) => ({ kind: "table", tab }));
    const menuResults: Result[] = menuItems
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.section.toLowerCase().includes(q),
      )
      .slice(0, 8)
      .map((item) => ({ kind: "menu", item }));
    return [...nav, ...tableResults, ...menuResults];
  }, [query, menuItems, tabs]);

  useEffect(() => setSelected(0), [results.length]);

  const go = (result: Result) => {
    if (result.kind === "nav") {
      onClose();
      navigate(result.to);
      return;
    }
    if (result.kind === "table") {
      setActiveOrder(result.tab, null);
      onClose();
      navigate("/orders", { state: { tab: result.tab, orderId: null } });
      return;
    }
    // Menu item: needs a table first.
    if (!activeTab) {
      setMenuHint("Pick a table first — search for a table above, then add menu items.");
      return;
    }
    onClose();
    navigate("/orders", { state: { tab: activeTab, orderId: null } });
  };

  // Keyboard: Esc closes, arrows move, Enter picks.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelected((s) => Math.min(s + 1, results.length - 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelected((s) => Math.max(s - 1, 0));
      }
      if (e.key === "Enter" && results[selected]) {
        e.preventDefault();
        go(results[selected]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, results, selected, activeTab]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-ink/40 px-4 pt-[12dvh] animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-[var(--radius-card)] border border-black/10 bg-surface shadow-[var(--shadow-modal)] animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-black/10 px-4">
          <Search size={18} className="shrink-0 text-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search menu, tables, or go to…"
            aria-label="Search menu, tables, or go to a page"
            className="h-14 w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-muted"
          />
          <kbd className="shrink-0 rounded-md border border-black/10 bg-cream px-2 py-1 text-xs font-medium text-muted">
            ESC
          </kbd>
        </div>

        {menuHint && (
          <p role="alert" className="border-b border-black/10 bg-terra-soft px-4 py-2.5 text-sm text-ink">
            {menuHint}
          </p>
        )}

        <div className="max-h-[50dvh] overflow-y-auto p-2 scrollbar-thin">
          {results.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-muted">
              No matches for “{query}”. Try a menu item, a table number, or a page name.
            </p>
          ) : (
            results.map((r, i) => (
              <button
                key={
                  r.kind === "nav"
                    ? `nav-${r.to}`
                    : r.kind === "table"
                      ? `tab-${r.tab.id}`
                      : `menu-${r.item.id}`
                }
                type="button"
                onMouseEnter={() => setSelected(i)}
                onClick={() => go(r)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors",
                  i === selected ? "bg-sand-soft" : "bg-transparent",
                )}
              >
                {r.kind === "nav" ? (
                  <NavIcon icon={r.icon} />
                ) : r.kind === "table" ? (
                  <span
                    className={cn(
                      "size-2.5 shrink-0 rounded-full",
                      r.tab.tableStatus === "occupied" ? "bg-terra" : "bg-sage",
                    )}
                  />
                ) : (
                  <UtensilsCrossed size={16} className="shrink-0 text-muted" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium text-ink">
                    {r.kind === "nav"
                      ? r.label
                      : r.kind === "table"
                        ? `Table ${r.tab.tableNumber}`
                        : r.item.name}
                  </span>
                  <span className="block truncate text-xs text-muted">
                    {r.kind === "nav"
                      ? r.hint
                      : r.kind === "table"
                        ? r.tab.tableStatus === "occupied"
                          ? "Occupied — open the order"
                          : "Free — start a new order"
                        : `${r.item.section} · €${r.item.price.toFixed(2)}`}
                  </span>
                </span>
                <ArrowRight size={16} className="shrink-0 text-muted" />
              </button>
            ))
          )}
        </div>

        <div className="border-t border-black/10 bg-cream px-4 py-2.5 text-xs text-muted">
          ↑↓ to move · Enter to open · Esc to close
        </div>
      </div>
    </div>
  );
}
