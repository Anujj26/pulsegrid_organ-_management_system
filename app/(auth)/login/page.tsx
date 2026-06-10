"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to login");
      }

      localStorage.setItem("userAuth", JSON.stringify({ id: data.id, name: data.name, role: data.role }));
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel w-full max-w-md p-8 md:p-10">
      <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[rgba(126,242,173,0.16)] blur-3xl -z-10" />
      <p className="eyebrow text-center">Organ Management System</p>
      <h1 className="mt-4 text-center text-3xl font-semibold tracking-tight text-white">
        Welcome back
      </h1>
      <p className="mt-2 text-center text-sm text-[var(--muted)]">
        Sign in to your account
      </p>

      {error && <p className="mt-4 text-sm text-[var(--danger)] text-center">{error}</p>}

      <form className="mt-6 space-y-5" onSubmit={handleLogin}>
        <label className="block">
          <span className="field-label">Email / Admin User</span>
          <input
            type="text"
            required
            className="field-input"
            placeholder="admin / you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        
        <label className="block">
          <span className="field-label">Password</span>
          <input
            type="password"
            required
            className="field-input"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[#02110b] hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-[var(--muted)]">
        Don't have an account?{" "}
        <Link href="/signup" className="font-semibold text-[var(--accent)] hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}
