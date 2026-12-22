import RestroosLogo from "@/components/restroos/RestroosLogo";
import { useAuth } from "@/contexts/AuthContext";
import axios from "axios";
import { Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";

const DEMO_ACCOUNTS = [
  { label: "Admin", email: "admin@restroos.com", password: "Admin@123" },
  { label: "Chef", email: "chef@restroos.com", password: "Password123" },
  { label: "Waiter", email: "waiter@restroos.com", password: "Password123" },
  { label: "Cashier", email: "cashier@restroos.com", password: "Password123" },
  { label: "Customer", email: "sita@example.com", password: "Password123" },
];

export default function LoginPage() {
  const { login, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const loggedInUser = await login({ email, password });
      toast.success(`Welcome back, ${loggedInUser.fullName}!`);
      navigate(getDashboardPath(loggedInUser.role), { replace: true });
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.message || "Invalid email or password"
        : "Login failed";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col justify-center px-4 py-10 sm:px-6 lg:w-1/2">
      <div className="mx-auto w-full max-w-md">
        <Link to="/" className="mb-6 inline-block">
          <RestroosLogo />
        </Link>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Sign In
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Enter your email and password to access your Restroos account.
        </p>

        {/* Quick-fill demo account buttons (controlled by VITE_DEMO_MODE) */}
        {import.meta.env.VITE_DEMO_MODE !== "false" && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/50 dark:bg-amber-950/30">
            <p className="mb-2 text-xs font-semibold text-amber-900 dark:text-amber-200">
              Quick Fill Demo Accounts (for testing):
            </p>
            <div className="space-y-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <div
                  key={acc.email}
                  className="flex items-center justify-between rounded-lg bg-white/80 px-2.5 py-1.5 text-xs dark:bg-gray-900/60"
                >
                  <div className="truncate pr-2">
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {acc.label}:
                    </span>{" "}
                    <span className="text-gray-600 dark:text-gray-300">{acc.email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => fillDemo(acc.email, acc.password)}
                    className="shrink-0 rounded-md bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-amber-600"
                  >
                    Use
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign In
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-gray-600 dark:text-gray-400">
          New customer?{" "}
          <Link to="/signup" className="font-semibold text-red-600 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
