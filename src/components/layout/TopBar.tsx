import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { CommandPalette } from "./CommandPalette";

function initials(name?: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return (parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "");
}

export function TopBar({ title }: { title?: string }) {
  const { user } = useAuth();
  const [paletteOpen, setPaletteOpen] = useState(false);

  // ⌘K / Ctrl+K opens search anywhere in the app.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-black/10 bg-surface px-6">
      <div className="min-w-0">
        {title && (
          <h1 className="truncate text-lg font-bold tracking-tight text-ink">
            {title}
          </h1>
        )}
      </div>

      {/* Real search — opens the Command-K palette. */}
      <button
        type="button"
        onClick={() => setPaletteOpen(true)}
        className="flex h-11 w-full max-w-md cursor-pointer items-center gap-2.5 rounded-full border border-black/10 bg-cream px-4 text-[15px] text-muted transition-colors hover:border-forest/40 hover:text-ink"
        aria-label="Search menu, tables, or go to a page"
      >
        <Search size={16} className="shrink-0" />
        <span className="flex-1 truncate text-left">
          Search menu, tables, or go to…
        </span>
        <kbd className="shrink-0 rounded-md border border-black/10 bg-surface px-2 py-0.5 text-xs font-medium text-muted">
          ⌘K
        </kbd>
      </button>

      <div className="flex shrink-0 items-center gap-3">
        <div className="text-right">
          <p className="text-sm font-semibold text-ink">{user?.fullName}</p>
          <p className="text-xs text-muted">
            {user?.roles[0]?.toUpperCase() ?? "STAFF"}
          </p>
        </div>
        <div
          className="flex size-10 items-center justify-center rounded-full bg-forest text-sm font-bold text-white"
          aria-hidden="true"
        >
          {initials(user?.fullName).toUpperCase()}
        </div>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </header>
  );
}
