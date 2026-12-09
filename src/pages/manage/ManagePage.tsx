import { useState } from "react";
import { AppShell } from "../../components/layout/AppShell";
import { TableManager } from "../../components/manage/TableManager";
import { MenuManager } from "../../components/manage/MenuManager";
import { cn } from "../../lib/cn";

export function ManagePage() {
  const [tab, setTab] = useState<"menu" | "tables">("menu");

  return (
    <AppShell title="Manage">
      <div className="p-6">
        {/* One thing at a time — tabs instead of stacking Menu + Tables. */}
        <div className="mb-5 flex gap-2" role="tablist" aria-label="Manage">
          {(
            [
              ["menu", "Menu items"],
              ["tables", "Tables"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={cn(
                "min-h-11 cursor-pointer rounded-full px-5 text-sm font-semibold transition-colors",
                tab === key
                  ? "bg-forest text-white shadow-card"
                  : "border border-black/10 bg-surface text-ink-soft hover:text-ink",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        {tab === "menu" ? <MenuManager /> : <TableManager />}
      </div>
    </AppShell>
  );
}
