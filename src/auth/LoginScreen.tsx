import { useEffect, useState } from "react";
import { useAuth, useUsingDefaultCredentials } from "./AuthContext";
import { probeCloudHealth } from "../lib/cloudApi";
import {
  AlertIcon,
  CloudIcon,
  FlameIcon,
  LoaderIcon,
  LockIcon,
  LogInIcon,
} from "../components/icons";

export function LoginScreen() {
  const { login, mode } = useAuth();
  const usingDefaultCredentials = useUsingDefaultCredentials();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [serverIssue, setServerIssue] = useState<string | null>(null);

  const cloud = mode === "cloud";

  useEffect(() => {
    if (!cloud) return;
    probeCloudHealth().then((h) => {
      if (!h.database) {
        setServerIssue("DATABASE_URL is missing on Vercel.");
        return;
      }
      if (!h.authSecret) {
        setServerIssue("AUTH_SECRET is missing or too short on Vercel (needs 16+ characters).");
        return;
      }
      if (!h.teamPassword) {
        setServerIssue("TEAM_PASSWORD is missing on Vercel.");
      }
    });
  }, [cloud]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await login(identifier, password);
    setBusy(false);
    if (!res.ok) setError(res.error ?? "Sign in failed.");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-maroon-900 to-maroon-950 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center text-white">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
            <FlameIcon className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-bold">
            Boiler Inspection Management
          </h1>
          <p className="text-sm text-maroon-200">
            Fleet safety inspections &amp; compliance tracking
          </p>
          {cloud && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-200">
              <CloudIcon className="h-3.5 w-3.5" />
              Cloud database (Neon)
            </p>
          )}
        </div>

        <form onSubmit={submit} className="rounded-2xl bg-white p-6 shadow-xl">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
            <LockIcon className="h-5 w-5 text-maroon-700" />
            Sign in
          </h2>

          {cloud && (
            <p className="mb-3 text-xs text-slate-500">
              Use <strong>TEAM_USERNAME</strong> and <strong>TEAM_PASSWORD</strong>{" "}
              from this Vercel project&apos;s environment variables.
            </p>
          )}

          {serverIssue && (
            <p className="mb-3 flex items-start gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
              Server setup error: {serverIssue} Fix in Vercel → Settings →
              Environment Variables, then redeploy.
            </p>
          )}

          <label className="mb-3 block">
            <span className="label">Username</span>
            <input
              className="input"
              type="text"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                setError(null);
              }}
              autoFocus
              autoComplete="username"
            />
          </label>
          <label className="block">
            <span className="label">Password</span>
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(null);
              }}
              autoComplete="current-password"
            />
          </label>

          {error && (
            <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-red-600">
              <AlertIcon className="h-4 w-4" />
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary mt-5 w-full" disabled={busy}>
            {busy ? (
              <LoaderIcon className="h-4 w-4 animate-spin" />
            ) : (
              <LogInIcon className="h-4 w-4" />
            )}
            Sign in
          </button>

          {usingDefaultCredentials && (
            <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
              Local mode — use <strong>admin</strong> / <strong>boiler-2026</strong>.
              For Neon cloud data, open{" "}
              <strong>boiler-compliance-dashboard.vercel.app</strong> or redeploy
              this URL from GitHub with server env vars set.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
