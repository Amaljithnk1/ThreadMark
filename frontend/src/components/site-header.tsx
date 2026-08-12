"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

interface SiteHeaderProps {
  transparent?: boolean;
}

export function SiteHeader({ transparent = false }: SiteHeaderProps) {
  const { user, clear } = useAuthStore();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!transparent) return; // Only need scroll listener if it starts transparent
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [transparent]);

  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST' });
    } finally {
      clear();
      window.location.assign('/');
    }
  }

  // If transparent=false (marketplace), always show background.
  // If transparent=true (landing page), only show background when scrolled.
  const showBackground = !transparent || scrolled;

  return (
    <header 
      style={showBackground ? { backgroundColor: 'rgba(237, 230, 216, 0.85)' } : {}} 
      className={`sticky top-0 z-50 transition-all duration-300 ${showBackground ? "backdrop-blur-md shadow-sm" : "bg-transparent"}`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 md:px-8">
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight text-indigo-dye">ThreadMark</Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link href="/marketplace">Marketplace</Link>
          <Link href="/marketplace?stockType=ready_stock">Ready stock</Link>
          <Link href="/marketplace?sustainabilityTag=deadstock">Sustainable sourcing</Link>
        </nav>
        <div className="flex items-center gap-3 text-sm">
          {user ? (
            <>
              <Link href={`/${user.role === 'buyer' ? 'buyer' : user.role}`} className="rounded-sm px-3 py-2 font-medium hover:bg-indigo-dye/10">
                {user.role === 'buyer' ? 'Dashboard' : user.role === 'supplier' ? 'Supplier desk' : 'Admin'}
              </Link>
              <button onClick={() => void logout()} className="rounded-sm border border-indigo-dye px-3 py-2 font-semibold text-indigo-dye">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-sm px-3 py-2 font-medium hover:bg-indigo-dye/10">Sign in</Link>
              <Link href="/register" className="rounded-sm bg-indigo-dye px-4 py-2 font-semibold text-cotton hover:bg-indigo-dye/90">Create account</Link>
            </>
          )}
        </div>
      </div>
      <nav aria-label="Mobile marketplace navigation" className="flex gap-4 overflow-x-auto border-t border-loom/60 px-5 py-2 text-xs font-semibold md:hidden">
        <Link href="/marketplace">Marketplace</Link>
        <Link href="/marketplace?stockType=ready_stock">Ready stock</Link>
        <Link href="/marketplace?sustainabilityTag=deadstock">Deadstock</Link>
        {user?.role === "buyer" && <Link href="/cart">Cart</Link>}
      </nav>
    </header>
  );
}
