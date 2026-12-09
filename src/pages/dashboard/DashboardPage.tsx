import { useState } from "react";
import { AppShell } from "../../components/layout/AppShell";
import { TableGrid } from "../../components/dashboard/TableGrid";
import { OrderPanel } from "../../components/dashboard/OrderPanel";

interface Tab {
  id: number;
  tableNumber: string;
  tableStatus: string;
  createdAt: string;
}

export function DashboardPage() {
  const [selectedTab, setSelectedTab] = useState<Tab | null>(null);

  return (
    <AppShell title="Dashboard">
      <div className="flex min-h-full">
        <div className="min-w-0 flex-1">
          <TableGrid
            selectedTableId={selectedTab?.id ?? null}
            onTableSelect={(tab) => setSelectedTab(tab)}
          />
        </div>
        <OrderPanel selectedTab={selectedTab} />
      </div>
    </AppShell>
  );
}
