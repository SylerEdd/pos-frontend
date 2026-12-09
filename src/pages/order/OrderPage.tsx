import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search, Minus, Plus, UtensilsCrossed, CupSoda, Martini, Beer, Wine, Utensils } from "lucide-react";
import { AppShell } from "../../components/layout/AppShell";
import { Button, Chip, EmptyState, Field } from "../../components/ui";
import { getAllMenuItems } from "../../api/menuItemApi";
import { useAuth } from "../../context/AuthContext";
import { useOrder } from "../../context/OrderContext";
import { getOrdersByTab } from "../../api/orderApi";
import axios from "axios";
import { cn } from "../../lib/cn";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "/api",
  withCredentials: true,
});

interface MenuItem {
  id: number;
  name: string;
  price: number;
  section: string;
}
interface OrderItem {
  id: number;
  menuItemId: number;
  menuItemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}
interface Tab {
  id: number;
  tableNumber: string;
  tableStatus: string;
  createdAt: string;
}

/* Menu items have no photo in the API (id / name / price / section only),
   so each section gets a large, consistent icon tile instead of an
   invented photo — food-first, without fake data. */
function SectionIcon({ section }: { section: string }) {
  const cls = "size-7 text-forest";
  switch (section.toUpperCase()) {
    case "FOOD":
      return <UtensilsCrossed className={cls} />;
    case "DRINK":
      return <CupSoda className={cls} />;
    case "COCKTAIL":
      return <Martini className={cls} />;
    case "BEER":
      return <Beer className={cls} />;
    case "WINE":
      return <Wine className={cls} />;
    default:
      return <Utensils className={cls} />;
  }
}

export function OrderPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { tab, orderId: initialOrderId } = (location.state ?? {}) as {
    tab: Tab;
    orderId: number | null;
  };
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [orderId, setOrderId] = useState<number | null>(initialOrderId ?? null);
  const [totalAmount, setTotalAmount] = useState(0);
  const [pendingItems, setPendingItems] = useState<{ menuItem: MenuItem; quantity: number }[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [showCustom, setShowCustom] = useState(false);
  const [customAmount, setCustomAmount] = useState("");
  const [amountDue, setAmountDue] = useState(0);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");
  const { clearActiveOrder } = useOrder();

  useEffect(() => {
    getAllMenuItems()
      .then((res) => setMenuItems(res.data))
      .catch(() => setPageError("Menu could not be loaded. Check your connection and try again."));
  }, []);

  useEffect(() => {
    if (!initialOrderId || !tab) return;
    getOrdersByTab(tab.id).then((res) => {
      const open = res.data.find((o: { status: string }) => o.status === "OPEN");
      if (open) {
        setOrderItems(open.orderItems);
        setTotalAmount(open.totalAmount);
        setAmountDue(open.amountDue);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOrderId]);

  const addItem = (menuItem: MenuItem) => {
    setPendingItems((prev) => {
      const existing = prev.find((i) => i.menuItem.id === menuItem.id);
      if (existing) {
        return prev.map((i) =>
          i.menuItem.id === menuItem.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [...prev, { menuItem, quantity: 1 }];
    });
  };

  const refreshOrder = (id: number) =>
    api.get(`/orders/${id}`).then((res) => {
      setOrderItems(res.data.orderItems);
      setTotalAmount(res.data.totalAmount);
      setAmountDue(res.data.amountDue);
    });

  const sections = useMemo(
    () => ["ALL", ...Array.from(new Set(menuItems.map((m) => m.section)))],
    [menuItems],
  );
  const sectionCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: menuItems.length };
    menuItems.forEach((m) => {
      counts[m.section] = (counts[m.section] ?? 0) + 1;
    });
    return counts;
  }, [menuItems]);

  const filteredItems = menuItems.filter((m) => {
    const matchesFilter = filter === "ALL" || m.section === filter;
    const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const pendingTotal = pendingItems.reduce((sum, p) => sum + p.menuItem.price * p.quantity, 0);
  const pendingCount = (id: number) =>
    pendingItems.find((p) => p.menuItem.id === id)?.quantity ?? 0;
  const shownTotal = orderId === null ? pendingTotal : totalAmount > 0 ? amountDue : totalAmount;

  const handleSend = async () => {
    if (pendingItems.length === 0) {
      navigate("/dashboard");
      return;
    }
    setSaving(true);
    setPageError("");
    try {
      let id: number | null = orderId;
      if (!id) {
        const res = await api.post("/orders", { tabId: tab.id, userId: user?.id });
        id = res.data.id as number;
        await api.patch(`/tabs/${tab.id}/status`, { tableStatus: "occupied" });
      }
      const orderIdToUse: number = id;
      for (const p of pendingItems) {
        await api.post(`/orders/${orderIdToUse}/items`, { menuItemId: p.menuItem.id, quantity: p.quantity });
      }
      await refreshOrder(orderIdToUse);
      setOrderId(orderIdToUse);
      setPendingItems([]);
      navigate("/dashboard");
    } catch {
      setPageError("The order could not be sent. Check your connection and try again — nothing was lost, your items are still here.");
    } finally {
      setSaving(false);
    }
  };

  const handlePay = async (method: "CASH" | "CARD", amount: number) => {
    if (!orderId) return;
    setSaving(true);
    try {
      await api.post(`/orders/${orderId}/pay`, { amount, paymentMethod: method });
      navigate("/dashboard");
    } catch {
      setPageError("Payment could not be recorded. Try again — the order is still open.");
    } finally {
      setSaving(false);
    }
  };

  // No table in state (e.g. refreshed / deep-linked) — send staff back
  // to the dashboard instead of crashing on tab.tableNumber.
  if (!tab) {
    return (
      <AppShell title="Order">
        <div className="p-6">
          <EmptyState
            title="No table selected"
            body="Pick a table from the dashboard first, then add items to its order."
            action={<Button onClick={() => navigate("/dashboard")}>Go to dashboard</Button>}
          />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title={`Table ${tab.tableNumber}`}>
      <div className="flex min-h-full">
        {/* Menu — Airbnb-style search + filter, Aesop-style cards */}
        <div className="flex min-w-0 flex-1 flex-col p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold tracking-tight">
                Table {tab.tableNumber}
              </h2>
              <p className="text-sm text-muted">
                {orderId ? `Order #${orderId}` : "New order"} · tap an item to add it
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                clearActiveOrder();
                navigate("/dashboard");
              }}
              className="min-h-11 cursor-pointer rounded-xl px-3 text-sm font-medium text-ink-soft hover:bg-black/5 hover:text-ink"
            >
              ← Back to dashboard
            </button>
          </div>

          {pageError && (
            <p role="alert" className="mb-4 rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
              {pageError}
            </p>
          )}

          <div className="relative mb-4">
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="search"
              placeholder="Search menu items…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search menu items"
              className="h-12 w-full rounded-full border border-black/10 bg-surface pl-11 pr-4 text-[15px] outline-none placeholder:text-muted focus:border-forest focus:ring-2 focus:ring-forest/15"
            />
          </div>

          <div className="mask-fade-x mb-5 flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
            {sections.map((s) => (
              <Chip
                key={s}
                active={filter === s}
                count={sectionCounts[s]}
                onClick={() => setFilter(s)}
              >
                {s === "ALL" ? "All" : s.charAt(0) + s.slice(1).toLowerCase()}
              </Chip>
            ))}
          </div>

          {filteredItems.length === 0 ? (
            <EmptyState
              title={menuItems.length === 0 ? "No menu items yet" : "No matches"}
              body={
                menuItems.length === 0
                  ? "Add items in Manage → Menu, then they will appear here."
                  : `Nothing matches “${search}” in ${filter === "ALL" ? "the menu" : filter}. Try a different search or section.`
              }
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {filteredItems.map((item) => {
                const qty = pendingCount(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => addItem(item)}
                    aria-label={`Add ${item.name}, €${item.price.toFixed(2)}${qty ? `, ${qty} already added` : ""}`}
                    className={cn(
                      "group relative flex min-h-36 cursor-pointer flex-col items-start gap-3 rounded-[var(--radius-card)] border bg-surface p-4 text-left shadow-[var(--shadow-card)] transition-all duration-150 ease-out",
                      "hover:-translate-y-0.5 hover:border-forest/30 hover:shadow-[var(--shadow-lift)] active:scale-[0.98]",
                      qty > 0 && "border-forest ring-2 ring-forest/20",
                    )}
                  >
                    <span className="flex size-14 items-center justify-center rounded-[var(--radius-inner)] bg-sand-soft transition-transform duration-150 group-hover:scale-105">
                      <SectionIcon section={item.section} />
                    </span>
                    <span className="w-full">
                      <span className="block text-[15px] leading-snug font-semibold text-ink">
                        {item.name}
                      </span>
                      <span className="mt-1 block text-sm text-muted">{item.section}</span>
                      <span className="mt-2 block text-[15px] font-bold tabular-nums text-ink">
                        €{item.price.toFixed(2)}
                      </span>
                    </span>
                    {qty > 0 && (
                      <span className="absolute top-3 right-3 flex size-7 items-center justify-center rounded-full bg-forest text-xs font-bold text-white tabular-nums">
                        ×{qty}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Current order — one primary action, in one spot */}
        <div className="flex w-80 shrink-0 flex-col border-l border-black/10 bg-surface">
          <div className="border-b border-black/10 px-6 py-4">
            <h3 className="text-base font-bold text-ink">Table {tab.tableNumber}</h3>
            <p className="mt-0.5 text-xs text-muted">
              {orderId ? `Order #${orderId}` : "No order yet"}
            </p>
          </div>

          <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-6 py-4 scrollbar-thin">
            {orderItems.length === 0 && pendingItems.length === 0 && (
              <p className="text-sm text-muted">
                Add items from the menu — they will appear here before you send them.
              </p>
            )}

            {orderItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{item.menuItemName}</p>
                  <p className="text-xs text-muted">
                    ×{item.quantity} · €{item.unitPrice.toFixed(2)} each · sent
                  </p>
                </div>
                <p className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                  €{item.totalPrice.toFixed(2)}
                </p>
              </div>
            ))}

            {orderItems.length > 0 && pendingItems.length > 0 && (
              <div className="my-1 flex items-center gap-2">
                <div className="h-px flex-1 bg-black/10" />
                <span className="text-xs font-medium text-muted">new</span>
                <div className="h-px flex-1 bg-black/10" />
              </div>
            )}

            {pendingItems.map((p) => (
              <div key={p.menuItem.id} className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{p.menuItem.name}</p>
                  <p className="text-xs text-muted">€{p.menuItem.price.toFixed(2)} each</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Remove one ${p.menuItem.name}`}
                    onClick={() =>
                      setPendingItems((prev) =>
                        p.quantity === 1
                          ? prev.filter((i) => i.menuItem.id !== p.menuItem.id)
                          : prev.map((i) =>
                              i.menuItem.id === p.menuItem.id
                                ? { ...i, quantity: i.quantity - 1 }
                                : i,
                            ),
                      )
                    }
                    className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-black/10 text-base text-ink hover:bg-sand-soft"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-6 text-center text-sm font-semibold tabular-nums" aria-live="polite">
                    {p.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Add one ${p.menuItem.name}`}
                    onClick={() =>
                      setPendingItems((prev) =>
                        prev.map((i) =>
                          i.menuItem.id === p.menuItem.id
                            ? { ...i, quantity: i.quantity + 1 }
                            : i,
                        ),
                      )
                    }
                    className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-black/10 text-base text-ink hover:bg-sand-soft"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <p className="w-16 shrink-0 text-right text-sm font-semibold tabular-nums text-ink">
                  €{(p.menuItem.price * p.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-black/10 px-6 py-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-ink">
                {orderId && amountDue < totalAmount ? "Amount due" : "Total"}
              </span>
              <span className="text-base font-bold tabular-nums text-ink">
                €{shownTotal.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3 px-6 pb-5">
            <Button size="lg" variant="accent" className="w-full" disabled={saving} onClick={handleSend}>
              {saving ? "Sending…" : pendingItems.length > 0 ? `Send ${pendingItems.reduce((n, p) => n + p.quantity, 0)} item${pendingItems.reduce((n, p) => n + p.quantity, 0) === 1 ? "" : "s"}` : "Done — back to dashboard"}
            </Button>

            {user?.roles.includes("MANAGER") && orderId && (
              <div>
                <p className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">
                  Take payment
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <Button variant="secondary" disabled={saving} onClick={() => handlePay("CASH", amountDue)}>
                    Cash
                  </Button>
                  <Button variant="secondary" disabled={saving} onClick={() => handlePay("CARD", amountDue)}>
                    Card
                  </Button>
                  <Button variant="secondary" onClick={() => setShowCustom((v) => !v)}>
                    Custom
                  </Button>
                </div>
                <p className="mt-2 text-xs text-muted">
                  Card is labelled Card — the old “Visa” button only ever sent CARD.
                </p>
              </div>
            )}

            {showCustom && orderId && (
              <div className="flex flex-col gap-3 rounded-[var(--radius-inner)] border border-black/10 bg-cream p-4">
                <Field
                  label="Amount received"
                  type="number"
                  inputMode="decimal"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="0.00"
                  hint={`Amount due is €${amountDue.toFixed(2)}.`}
                />
                {customAmount !== "" && !Number.isNaN(parseFloat(customAmount)) && (
                  <p className="text-sm font-semibold text-ink">
                    Change: €{Math.max(0, parseFloat(customAmount) - amountDue).toFixed(2)}
                  </p>
                )}
                <Button
                  disabled={saving}
                  onClick={async () => {
                    const paid = parseFloat(customAmount);
                    if (!paid || paid <= 0) return;
                    try {
                      await api.post(`/orders/${orderId}/pay`, {
                        amount: Math.min(paid, amountDue),
                        paymentMethod: "CASH",
                      });
                      const res = await api.get(`/orders/${orderId}`);
                      setOrderItems(res.data.orderItems);
                      setTotalAmount(res.data.totalAmount);
                      setAmountDue(res.data.amountDue);
                      setShowCustom(false);
                      setCustomAmount("");
                      if (res.data.amountDue <= 0) navigate("/dashboard");
                    } catch {
                      setPageError("Payment could not be recorded. Try again — the order is still open.");
                    }
                  }}
                >
                  Confirm payment
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
