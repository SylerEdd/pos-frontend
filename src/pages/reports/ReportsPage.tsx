import { useEffect, useState } from "react";
import { AppShell } from "../../components/layout/AppShell";
import { Button, EmptyState, Field, Stat } from "../../components/ui";
import { getAllOrders } from "../../api/orderApi";
import { cn } from "../../lib/cn";

interface OrderItem {
  id: number;
  menuItemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}
interface Payment {
  id: number;
  amount: number;
  paymentMethod: string;
  createdAt: string;
}
interface Order {
  id: number;
  tabId: number;
  totalAmount: number;
  status: string;
  orderItems: OrderItem[];
  payments: Payment[];
  totalPaid: number;
  openedAt: string;
  closedAt: string | null;
}

export function ReportsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    getAllOrders()
      .then((res) => {
        const closed = res.data.filter((o: Order) => o.status === "CLOSED");
        setOrders(closed);
      })
      .catch(() => setLoadError("Reports could not be loaded. Check your connection and try again."));
  }, []);

  const filteredOrders = orders.filter((o) => {
    if (!o.closedAt) return false;
    const closed = new Date(o.closedAt);
    if (fromDate && closed < new Date(fromDate)) return false;
    if (toDate && closed > new Date(toDate + "T23:59:59")) return false;
    return true;
  });

  const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalOrders = filteredOrders.length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-IE", { day: "2-digit", month: "short", year: "numeric" });
  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("en-IE", { hour: "2-digit", minute: "2-digit" });

  return (
    <AppShell title="Reports">
      <div className="flex min-h-full">
        <div className="flex min-w-0 flex-1 flex-col p-6">
          <div className="mb-5 flex flex-wrap items-end gap-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight">Closed orders</h2>
              <p className="text-sm text-muted">Revenue and orders for the dates you pick.</p>
            </div>
            <div className="ml-auto flex flex-wrap items-end gap-3">
              <Field label="From" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
              <Field label="To" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
              {(fromDate || toDate) && (
                <Button variant="ghost" onClick={() => { setFromDate(""); setToDate(""); }}>
                  Reset dates
                </Button>
              )}
            </div>
          </div>

          {loadError && (
            <p role="alert" className="mb-4 rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
              {loadError}
            </p>
          )}

          {/* Plain numbers — no glow, no gradient. */}
          <div className="mb-5 grid grid-cols-3 gap-3">
            <Stat label="Total revenue" value={`€${totalRevenue.toFixed(2)}`} sub={`${totalOrders} closed orders`} />
            <Stat label="Total orders" value={`${totalOrders}`} />
            <Stat label="Average order" value={`€${avgOrderValue.toFixed(2)}`} />
          </div>

          <div className="min-h-0 flex-1 overflow-hidden rounded-[var(--radius-card)] border border-black/10 bg-surface shadow-[var(--shadow-card)]">
            <div className="h-full overflow-y-auto scrollbar-thin">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-surface">
                  <tr className="border-b border-black/10 text-left">
                    {["Order", "Table", "Date", "Time", "Items", "Total", "Payment"].map((h) => (
                      <th key={h} className="px-4 py-3 text-xs font-semibold tracking-wide text-muted uppercase">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-muted">
                        No closed orders in this date range. Pick wider dates, or check back after orders close.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => (
                      <tr
                        key={order.id}
                        onClick={() => setSelectedOrder(order)}
                        className={cn(
                          "cursor-pointer border-b border-black/5 transition-colors hover:bg-sand-soft/60",
                          selectedOrder?.id === order.id && "bg-sand-soft",
                        )}
                      >
                        <td className="px-4 py-3 font-semibold text-ink">#{order.id}</td>
                        <td className="px-4 py-3 text-ink-soft">Table {order.tabId}</td>
                        <td className="px-4 py-3 text-ink-soft">{order.closedAt ? formatDate(order.closedAt) : "—"}</td>
                        <td className="px-4 py-3 text-ink-soft">{order.closedAt ? formatTime(order.closedAt) : "—"}</td>
                        <td className="px-4 py-3 text-ink-soft tabular-nums">{order.orderItems.length}</td>
                        <td className="px-4 py-3 font-semibold tabular-nums text-ink">€{order.totalAmount.toFixed(2)}</td>
                        <td className="px-4 py-3">
                          <span className="flex flex-wrap gap-1">
                            {order.payments.map((p) => (
                              <span
                                key={p.id}
                                className={cn(
                                  "rounded-full px-2 py-0.5 text-xs font-medium",
                                  p.paymentMethod === "CASH" ? "bg-sage-soft text-forest" : "bg-sand-soft text-ink-soft",
                                )}
                              >
                                {p.paymentMethod}
                              </span>
                            ))}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {selectedOrder ? (
          <div className="flex w-80 shrink-0 flex-col border-l border-black/10 bg-surface">
            <div className="border-b border-black/10 px-6 py-4">
              <h3 className="text-base font-bold text-ink">Order #{selectedOrder.id}</h3>
              <p className="mt-0.5 text-xs text-muted">
                Table {selectedOrder.tabId}
                {selectedOrder.closedAt ? ` · ${formatDate(selectedOrder.closedAt)} ${formatTime(selectedOrder.closedAt)}` : ""}
              </p>
            </div>
            <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-6 py-4 scrollbar-thin">
              {selectedOrder.orderItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{item.menuItemName}</p>
                    <p className="text-xs text-muted">×{item.quantity} · €{item.unitPrice.toFixed(2)} each</p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold tabular-nums text-ink">€{item.totalPrice.toFixed(2)}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-black/10 px-6 py-3">
              <div className="flex justify-between">
                <span className="text-sm font-bold text-ink">Total</span>
                <span className="text-sm font-bold tabular-nums text-ink">€{selectedOrder.totalAmount.toFixed(2)}</span>
              </div>
              <div className="mt-2 flex flex-col gap-1">
                {selectedOrder.payments.map((p) => (
                  <div key={p.id} className="flex justify-between text-xs text-muted">
                    <span>{p.paymentMethod}</span>
                    <span className="tabular-nums">€{p.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="px-6 pb-5">
              <Button size="lg" className="w-full" onClick={() => setShowReceipt(true)}>
                Print receipt
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex w-80 shrink-0 items-center justify-center border-l border-black/10 bg-surface">
            <EmptyState title="No order selected" body="Tap a row on the left to see its items and payments." />
          </div>
        )}
      </div>

      {showReceipt && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 animate-fade-in" onClick={() => setShowReceipt(false)}>
          <div
            className="w-96 max-w-full rounded-[var(--radius-card)] bg-surface p-8 shadow-[var(--shadow-modal)] animate-fade-up"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`Receipt for order ${selectedOrder.id}`}
          >
            <div className="mb-6 text-center">
              <h2 className="text-2xl font-bold tracking-tight text-ink">FlowServe</h2>
              <p className="mt-1 text-xs text-muted">POS Receipt</p>
            </div>
            <div className="border-t border-dashed border-black/15 pt-4">
              {[
                ["Order", `#${selectedOrder.id}`],
                ["Table", `${selectedOrder.tabId}`],
                ["Date", selectedOrder.closedAt ? `${formatDate(selectedOrder.closedAt)} ${formatTime(selectedOrder.closedAt)}` : "—"],
              ].map(([k, v]) => (
                <div key={k} className="mb-1 flex justify-between text-sm text-ink-soft">
                  <span>{k}</span>
                  <span className="font-medium text-ink">{v}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-2 border-t border-dashed border-black/15 py-4">
              {selectedOrder.orderItems.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-ink-soft">{item.menuItemName} ×{item.quantity}</span>
                  <span className="font-medium tabular-nums text-ink">€{item.totalPrice.toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-dashed border-black/15 pt-4">
              <div className="mb-2 flex justify-between font-bold text-ink">
                <span>Total</span>
                <span className="tabular-nums">€{selectedOrder.totalAmount.toFixed(2)}</span>
              </div>
              {selectedOrder.payments.map((p) => (
                <div key={p.id} className="flex justify-between text-sm text-muted">
                  <span>{p.paymentMethod}</span>
                  <span className="tabular-nums">€{p.amount.toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => setShowReceipt(false)}>
                Close
              </Button>
              <Button className="flex-1" onClick={() => window.print()}>
                Print
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
