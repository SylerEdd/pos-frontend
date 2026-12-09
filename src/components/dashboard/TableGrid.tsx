import { useEffect, useState } from "react";
import { TableCard } from "./TableCard";
import { getAllTabs } from "../../api/tabApi";
import { getAllOrders } from "../../api/orderApi";
import { EmptyState } from "../ui";

interface Tab {
  id: number;
  tableNumber: string;
  tableStatus: string;
  createdAt: string;
}

interface TableGridProps {
  selectedTableId: number | null;
  onTableSelect: (tab: Tab) => void;
}

export function TableGrid({ selectedTableId, onTableSelect }: TableGridProps) {
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [orderOpenedAt, setOrderOpenedAt] = useState<Record<number, string>>({});
  const [orderTotal, setOrderTotal] = useState<Record<number, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    Promise.all([getAllTabs(), getAllOrders()])
      .then(([tabsRes, ordersRes]) => {
        setTabs(tabsRes.data);
        const opened: Record<number, string> = {};
        const totals: Record<number, number> = {};
        ordersRes.data.forEach((order: { status: string; tabId: number; openedAt: string; totalAmount: number }) => {
          if (order.status === "OPEN") {
            opened[order.tabId] = order.openedAt;
            totals[order.tabId] = order.totalAmount;
          }
        });
        setOrderOpenedAt(opened);
        setOrderTotal(totals);
      })
      .catch(() => setLoadError("Tables could not be loaded. Check your connection and try again."))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted">
        Loading tables…
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="p-6">
        <EmptyState
          title="Tables could not be loaded"
          body={loadError}
          action={
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-11 cursor-pointer rounded-xl bg-forest px-4 text-sm font-semibold text-white"
            >
              Try again
            </button>
          }
        />
      </div>
    );
  }

  if (tabs.length === 0) {
    return (
      <div className="p-6">
        <EmptyState
          title="No tables yet"
          body="Add your first table in Manage → Tables, then it will appear here ready to take orders."
        />
      </div>
    );
  }

  const occupied = tabs.filter((t) => t.tableStatus === "occupied").length;
  const free = tabs.length - occupied;

  return (
    <div className="p-6">
      <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <h2 className="text-xl font-bold tracking-tight text-ink">Tables</h2>
        <span className="flex items-center gap-2 text-sm text-muted">
          <span className="size-2.5 rounded-full bg-sage" aria-hidden="true" />
          {free} free
        </span>
        <span className="flex items-center gap-2 text-sm text-muted">
          <span className="size-2.5 rounded-full bg-terra" aria-hidden="true" />
          {occupied} occupied
        </span>
        <span className="ml-auto text-sm text-muted">
          {tabs.length} tables · tap a table to see its order
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {tabs.map((tab) => (
          <TableCard
            key={tab.id}
            tableNumber={tab.tableNumber}
            tableStatus={tab.tableStatus}
            openedAt={orderOpenedAt[tab.id] ?? ""}
            orderTotal={orderTotal[tab.id]}
            isSelected={selectedTableId === tab.id}
            onClick={() => onTableSelect(tab)}
          />
        ))}
      </div>
    </div>
  );
}
