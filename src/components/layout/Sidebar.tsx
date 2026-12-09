import { useAuth } from "../../context/AuthContext";
import { useNavigate, useLocation, NavLink } from "react-router-dom";
import { useOrder } from "../../context/OrderContext";
import {
  LayoutDashboard,
  ClipboardList,
  Settings,
  LogOut,
  Wrench,
  BarChart2,
} from "lucide-react";
import { cn } from "../../lib/cn";

function NavItem({
  to,
  icon,
  label,
  active,
}: {
  to?: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}) {
  const cls = ({ isActive }: { isActive: boolean }) =>
    cn(
      "flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors duration-150",
      isActive || active
        ? "bg-forest text-white shadow-card"
        : "text-ink-soft hover:bg-black/5 hover:text-ink",
    );
  if (to) {
    return (
      <NavLink to={to} className={cls}>
        {icon}
        {label}
      </NavLink>
    );
  }
  return null;
}

export function Sidebar() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const { activeTab, activeOrderId } = useOrder();
  const location = useLocation();
  const isManager = user?.roles.includes("MANAGER");

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const openOrder = () => {
    if (activeTab) {
      navigate("/orders", {
        state: { tab: activeTab, orderId: activeOrderId },
      });
    } else {
      navigate("/dashboard");
    }
  };

  return (
    <aside className="flex w-60 shrink-0 flex-col justify-between border-r border-black/10 bg-surface px-3 py-5">
      <div>
        <div className="mb-6 px-2">
          <p className="text-lg font-bold tracking-tight text-ink">FlowServe</p>
          <p className="text-xs text-muted">Restaurant POS</p>
        </div>

        <nav className="flex flex-col gap-5" aria-label="Main">
          <div>
            <p className="mb-1.5 px-3 text-xs font-semibold tracking-wide text-muted uppercase">
              Service
            </p>
            <div className="flex flex-col gap-1">
              <NavItem
                to="/dashboard"
                icon={<LayoutDashboard size={18} />}
                label="Dashboard"
              />
              <button
                type="button"
                onClick={openOrder}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors duration-150",
                  location.pathname === "/orders"
                    ? "bg-forest text-white shadow-card"
                    : "text-ink-soft hover:bg-black/5 hover:text-ink",
                )}
              >
                <ClipboardList size={18} />
                Order
              </button>
            </div>
          </div>

          {isManager && (
            <div>
              <p className="mb-1.5 px-3 text-xs font-semibold tracking-wide text-muted uppercase">
                Manage
              </p>
              <div className="flex flex-col gap-1">
                <NavItem
                  to="/manage"
                  icon={<Wrench size={18} />}
                  label="Manage"
                />
                <NavItem
                  to="/reports"
                  icon={<BarChart2 size={18} />}
                  label="Reports"
                />
              </div>
            </div>
          )}
        </nav>
      </div>

      <div className="flex flex-col gap-1 border-t border-black/10 pt-3">
        <NavItem
          to="/settings"
          icon={<Settings size={18} />}
          label="User settings"
        />
        {/* Destructive action, separated from the rest. */}
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-[15px] font-medium text-danger transition-colors duration-150 hover:bg-danger-soft"
        >
          <LogOut size={18} />
          Log out
        </button>
      </div>
    </aside>
  );
}
