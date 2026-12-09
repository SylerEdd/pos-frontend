import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getOrdersByTab } from "../../api/orderApi";
import { useOrder } from "../../context/OrderContext";
import { Button, EmptyState } from "../ui";

interface OrderItem {
  id: number;
  menuItemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface Order {
  id: number;
  status: string;
  totalAmount: number;
  orderItems: OrderItem[];
  openedAt: string;
}

interface Tab {
  id: number;
  tableNumber: string;
  tableStatus: string;
  createdAt: string;
}

export function OrderPanel({ selectedTab }: { selectedTab: Tab | null }) {
  const [order, setOrder] = useState<Order | null>(null);
  // Loading is derived, not set in the effect: we are loading whenever a
  // table is selected but its order has not been fetched yet.
  const [fetchedTabId, setFetchedTabId] = useState<number | null>(null);
  const isLoading = selectedTab !== null && fetchedTabId !== selectedTab.id;
  const navigate = useNavigate();
  const { setActiveOrder } = useOrder();

  useEffect(() => {
    if (!selectedTab) return;
    getOrdersByTab(selectedTab.id)
      .then((res) => {
        const orders: Order[] = res.data;
        setOrder(orders.find((o) => o.status === "OPEN") ?? null);
      })
      .catch(() => setOrder(null))
      .finally(() => setFetchedTabId(selectedTab.id));
  }, [selectedTab]);

  const panel =
    "flex w-80 shrink-0 flex-col border-l border-black/10 bg-surface";

  if (!selectedTab) {
    return (
      <div className={panel}>
        <EmptyState
          title="No table selected"
          body="Tap a table on the left to see its order, or start a new one."
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={panel}>
        <p className="m-auto text-sm text-muted">Loading order…</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className={`${panel} items-center justify-center gap-4 p-6`}>
        <div className="text-center">
          <p className="text-[15px] font-semibold text-ink">
            Table {selectedTab.tableNumber} is free
          </p>
          <p className="mt-1 text-sm text-muted">
            No open order yet. Start one and add items from the menu.
          </p>
        </div>
        <Button
          size="lg"
          className="w-full"
          onClick={() => {
            setActiveOrder(selectedTab, null);
            navigate("/orders", { state: { tab: selectedTab, orderId: null } });
          }}
        >
          New order
        </Button>
      </div>
    );
  }

  return (
    <div className={`${panel} h-full`}>
      <div className="border-b border-black/10 px-6 py-4">
        <h3 className="text-base font-bold text-ink">
          Table {selectedTab.tableNumber}
        </h3>
        <p className="mt-0.5 text-xs text-muted">Order #{order.id}</p>
      </div>

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-6 py-4 scrollbar-thin">
        {order.orderItems.length === 0 ? (
          <p className="text-sm text-muted">
            No items yet — open the order and add from the menu.
          </p>
        ) : (
          order.orderItems.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">
                  {item.menuItemName}
                </p>
                <p className="text-xs text-muted">
                  ×{item.quantity} · €{item.unitPrice.toFixed(2)} each
                </p>
              </div>
              <p className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                €{item.totalPrice.toFixed(2)}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="border-t border-black/10 px-6 py-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-ink">Total</span>
          <span className="text-base font-bold tabular-nums text-ink">
            €{order.totalAmount.toFixed(2)}
          </span>
        </div>
      </div>

      <div className="px-6 pb-5">
        {/* Hover shows the next action + value. */}
        <Button
          size="lg"
          className="group w-full"
          onClick={() => {
            setActiveOrder(selectedTab, order.id);
            navigate("/orders", {
              state: { tab: selectedTab, orderId: order.id },
            });
          }}
        >
          <span className="group-hover:hidden">Edit order</span>
          <span className="hidden group-hover:inline">
            Edit order · €{order.totalAmount.toFixed(2)}
          </span>
        </Button>
      </div>
    </div>
  );
}
