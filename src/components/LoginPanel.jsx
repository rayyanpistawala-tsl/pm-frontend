import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { login as apiLogin } from "@/api/auth";
import { useAuth } from "@/context/AuthContext";

export function LoginPanel() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError("");
    setLoading(true);
    try {
      const result = await apiLogin(username, password);
      login(result.token, result.user);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-8">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl bg-cyan-500 flex items-center justify-center shrink-0">
            <span className="text-white text-sm font-bold">AI</span>
          </div>
          <div>
            <div className="font-bold text-base leading-tight">Ads Intelligence</div>
            <div className="text-xs text-muted-foreground">Agency Dashboard</div>
          </div>
        </div>

        <h1 className="text-xl font-bold mb-1">Sign in</h1>
        <p className="text-sm text-muted-foreground mb-6">
          Enter your credentials to access the dashboard.
        </p>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Username</label>
            <Input
              placeholder="e.g. admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              autoFocus
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Password</label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            />
          </div>

          {error && (
            <p className="text-sm text-destructive bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <Button onClick={handleLogin} disabled={loading} className="w-full mt-1">
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </div>

        <p className="text-xs text-muted-foreground text-center mt-5">
          Roles: admin · pm · exec · analyst
        </p>
      </div>
    </div>
  );
}
