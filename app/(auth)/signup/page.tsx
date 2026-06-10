"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { userRoles } from "@/lib/organ-data";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState(userRoles[0]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to sign up");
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
      <div className="absolute -left-10 -top-10 h-44 w-44 rounded-full bg-[rgba(134,210,255,0.16)] blur-3xl -z-10" />
      <p className="eyebrow text-center">Organ Management System</p>
      <h1 className="mt-4 text-center text-3xl font-semibold tracking-tight text-white">
        Create an account
      </h1>
      <p className="mt-2 text-center text-sm text-[var(--muted)]">
        Register to join the network
      </p>

      {error && <p className="mt-4 text-sm text-[var(--danger)] text-center">{error}</p>}

      <form className="mt-6 space-y-4" onSubmit={handleSignup}>
        <label className="block">
          <span className="field-label">Full Name</span>
          <input
            type="text"
            required
            className="field-input"
            placeholder="Dr. John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        
        <label className="block">
          <span className="field-label">Email address</span>
          <input
            type="email"
            required
            className="field-input"
            placeholder="you@example.com"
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

        <label className="block">
          <span className="field-label">Register As</span>
          <select 
            className="field-select" 
            value={role} 
            onChange={(e) => setRole(e.target.value as any)}
          >
            {userRoles.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-full border border-white/10 bg-white/8 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition disabled:opacity-50"
        >
          {loading ? "Signing up..." : "Sign Up"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-[var(--muted)]">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[var(--accent)] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
