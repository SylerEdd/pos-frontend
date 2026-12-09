import { Users, ArrowRight } from "lucide-react";
import { cn } from "../../lib/cn";

interface TableCardProps {
  tableNumber: string;
  tableStatus: string;
  openedAt: string;
  orderTotal?: number;
  isSelected: boolean;
  onClick: () => void;
}

export function TableCard({
  tableNumber,
  tableStatus,
  openedAt,
  orderTotal,
  isSelected,
  onClick,
}: TableCardProps) {
  const isOccupied = tableStatus === "occupied";

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("en-IE", {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      aria-label={`Table ${tableNumber}, ${isOccupied ? `occupied, order total €${(orderTotal ?? 0).toFixed(2)}` : "free"}`}
      className={cn(
        "group flex min-h-28 cursor-pointer flex-col justify-between rounded-[var(--radius-card)] border bg-surface p-4 text-left shadow-[var(--shadow-card)] transition-all duration-150 ease-out",
        "hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] active:scale-[0.98]",
        isSelected
          ? "border-forest ring-2 ring-forest/30"
          : "border-black/10 hover:border-forest/30",
      )}
    >
      <span className="flex items-start justify-between gap-2">
        <span className="text-lg font-bold tracking-tight text-ink">
          Table {tableNumber}
        </span>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
            isOccupied ? "bg-terra-soft text-terra-deep" : "bg-sage-soft text-forest",
          )}
        >
          <span
            className={cn(
              "size-2 rounded-full",
              isOccupied ? "bg-terra" : "bg-sage",
            )}
          />
          {isOccupied ? "Occupied" : "Free"}
        </span>
      </span>

      <span className="flex items-end justify-between gap-2">
        <span className="flex flex-col gap-0.5 text-sm text-muted">
          <span className="flex items-center gap-1.5">
            <Users size={14} aria-hidden="true" />
            {isOccupied ? "Order in progress" : "No order yet"}
          </span>
          {openedAt && <span>Opened {formatTime(openedAt)}</span>}
        </span>

        {/* Hover reveals the next action + value — Linear-style. */}
        <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-forest opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
          {isOccupied ? (
            <>
              €{(orderTotal ?? 0).toFixed(2)}
              <ArrowRight size={16} aria-hidden="true" />
            </>
          ) : (
            <>
              New order
              <ArrowRight size={16} aria-hidden="true" />
            </>
          )}
        </span>
      </span>
    </button>
  );
}
