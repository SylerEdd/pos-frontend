import { loginUser, quickLogin } from "../../api/authApi";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Button, Field } from "../../components/ui";

interface SavedUser {
  id: number;
  username: string;
  fullName: string;
}

function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase();
}

export function LoginPage() {
  const navigate = useNavigate();
  const { setUser, user, isLoading } = useAuth();
  const [form, setForm] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState({ username: "", password: "" });
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [savedUsers, setSavedUsers] = useState<SavedUser[]>([]);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const stored = localStorage.getItem("savedUsers");
    if (stored) setSavedUsers(JSON.parse(stored));
  }, []);

  useEffect(() => {
    if (!isLoading && user) navigate("/dashboard");
  }, [user, isLoading, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    setFormError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = { username: "", password: "" };
    let valid = true;
    if (!form.username.trim()) {
      newErrors.username = "Enter your username — it can't be blank.";
      valid = false;
    }
    if (!form.password.trim()) {
      newErrors.password = "Enter your password — it can't be blank.";
      valid = false;
    } else if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters — check for a typo.";
      valid = false;
    }
    if (!valid) {
      setErrors(newErrors);
      return;
    }

    try {
      setLoading(true);
      const res = await loginUser(form.username, form.password);
      const loggedIn = res.data.user;
      setUser({
        id: loggedIn.id,
        username: loggedIn.username,
        fullName: loggedIn.fullName,
        roles: loggedIn.roles,
      });
      const stored = localStorage.getItem("savedUsers");
      const existing: SavedUser[] = stored ? JSON.parse(stored) : [];
      if (!existing.find((u) => u.id === loggedIn.id)) {
        const updated = [
          ...existing,
          { id: loggedIn.id, username: loggedIn.username, fullName: loggedIn.fullName },
        ];
        localStorage.setItem("savedUsers", JSON.stringify(updated));
        setSavedUsers(updated);
      }
      navigate("/dashboard");
    } catch {
      setFormError("That username or password didn't match. Check both and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (userId: number) => {
    try {
      const res = await quickLogin(userId);
      setUser({
        id: res.data.id,
        username: res.data.username,
        fullName: res.data.fullName,
        roles: res.data.roles,
      });
      navigate("/dashboard");
    } catch {
      setFormError("Quick login didn't work for that user — sign in with your password instead.");
    }
  };

  const visibleUsers = savedUsers.slice(page * 3, page * 3 + 3);

  return (
    <div className="flex min-h-dvh w-full bg-cream text-ink">
      {/* Brand panel — calm, warm, no gradient, no giant type. */}
      <div className="hidden w-2/5 flex-col justify-between bg-forest p-10 text-white lg:flex">
        <p className="text-lg font-bold tracking-tight">FlowServe</p>
        <div>
          <h1 className="max-w-sm text-4xl leading-tight font-bold tracking-tight">
            Take orders fast, without the clutter.
          </h1>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-white/70">
            Tables, orders and payments in one calm place — built for the
            floor, not the back office.
          </p>
        </div>
        <p className="text-sm text-white/50">Restaurant POS</p>
      </div>

      {/* Login card */}
      <div className="flex flex-1 items-center justify-center px-6 py-10">
        <div className="w-full max-w-md animate-fade-up">
          <p className="mb-2 text-lg font-bold tracking-tight lg:hidden">FlowServe</p>
          <h2 className="text-2xl font-bold tracking-tight">Sign in</h2>
          <p className="mt-1 text-[15px] text-muted">
            Sign in with your staff account to start taking orders.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 flex flex-col gap-5">
            <Field
              label="Username"
              name="username"
              type="text"
              autoComplete="username"
              value={form.username}
              onChange={handleChange}
              placeholder="e.g. eddie"
              error={errors.username}
            />
            <Field
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              placeholder="Your password"
              error={errors.password}
            />
            {formError && (
              <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
                {formError}
              </p>
            )}
            <Button type="submit" size="lg" disabled={loading} className="w-full">
              {loading ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <div className="mt-8 rounded-[var(--radius-card)] border border-black/10 bg-surface p-5 shadow-[var(--shadow-card)]">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Quick login</p>
              {savedUsers.length > 3 && (
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={page === 0}
                    aria-label="Previous saved users"
                    className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-ink-soft hover:bg-black/5 disabled:opacity-40"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={(page + 1) * 3 >= savedUsers.length}
                    aria-label="Next saved users"
                    className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-ink-soft hover:bg-black/5 disabled:opacity-40"
                  >
                    ›
                  </button>
                </div>
              )}
            </div>
            {visibleUsers.length === 0 ? (
              <p className="mt-2 text-sm text-muted">
                No saved users yet — sign in once and your name will appear
                here next time.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {visibleUsers.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleQuickLogin(u.id)}
                    title={u.fullName}
                    className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-black/10 bg-cream px-3 py-2 text-sm font-medium text-ink transition-colors hover:border-forest/40 hover:bg-sand-soft"
                  >
                    <span className="flex size-7 items-center justify-center rounded-full bg-forest text-xs font-bold text-white">
                      {initials(u.fullName)}
                    </span>
                    {u.fullName}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
