"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; name: string; role: string } | null>(null);

  useEffect(() => {
    const authData = localStorage.getItem("userAuth");
    if (!authData) {
      router.push("/login");
    } else {
      setUser(JSON.parse(authData));
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("userAuth");
    router.push("/login");
  };

  if (!user) return null; // Avoid hydration mismatch / flash

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-black/40 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-4">
            <p className="eyebrow !mb-0">PulseGrid Dashboard</p>
            <span className="hidden rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-[var(--accent)] sm:inline-block">
              {user.name} ({user.role})
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="text-xs font-medium uppercase tracking-widest text-[var(--muted)] hover:text-white transition"
          >
            Log Out
          </button>
        </div>
      </header>
      {children}
    </div>
  );
}
