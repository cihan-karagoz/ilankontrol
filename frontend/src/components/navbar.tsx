'use client';

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShieldCheck,
  BarChart2,
  History,
  Layers,
  Sparkles,
  UserCheck,
  Home,
  Flag,
  LogIn,
  LogOut,
  ShieldAlert,
  Cpu,
  User
} from "lucide-react";

interface UserSession {
  email: string;
  role: "visitor" | "user" | "moderator" | "admin";
  name: string;
}

export const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<UserSession | null>(null);

  useEffect(() => {
    const readSession = () => {
      try {
        const stored = localStorage.getItem("ilankontrol_auth");
        if (stored) {
          setSession(JSON.parse(stored));
        } else {
          setSession(null);
        }
      } catch (e) {
        console.warn("Auth parse error:", e);
      }
    };

    readSession();
    window.addEventListener("storage", readSession);
    return () => window.removeEventListener("storage", readSession);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("ilankontrol_auth");
    setSession(null);
    router.push("/");
  };

  const isModeratorOrAdmin = session?.role === "moderator" || session?.role === "admin";

  const navLinks = [
    { href: "/", label: "Ana Sayfa", icon: Home },
    { href: "/analyze", label: "İlan Analiz", icon: Sparkles },
    { href: "/architecture", label: "Sistem Mimarisi", icon: Layers },
    { href: "/metrics", label: "Model Metrikleri", icon: BarChart2 },
    { href: "/history", label: "Geçmiş", icon: History },
    ...(isModeratorOrAdmin ? [{ href: "/reports", label: "Moderatör", icon: Flag }] : []),
  ];

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "admin":
        return { label: "Yönetici", color: "bg-purple-500/10 text-purple-400 border-purple-500/30", icon: Cpu };
      case "moderator":
        return { label: "Moderatör", color: "bg-amber-500/10 text-amber-400 border-amber-500/30", icon: ShieldAlert };
      case "user":
        return { label: "Kayıtlı", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30", icon: UserCheck };
      default:
        return { label: "Ziyaretçi", color: "bg-zinc-800 text-zinc-400 border-zinc-700", icon: User };
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-800 bg-black/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo -> Link to / */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <ShieldCheck className="w-5 h-5 text-black stroke-[2.5]" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold tracking-tight text-white text-base flex items-center gap-2">
              İlanKontrol
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700">
                v1.0 ML
              </span>
            </span>
            <span className="text-[10px] text-zinc-500 font-medium">
              Fake Job Posting Detection System
            </span>
          </div>
        </Link>

        {/* Gerçek Sayfa Rotaları (Real Page Links) */}
        <nav className="hidden md:flex items-center gap-1.5 text-xs font-semibold">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all duration-200 ${
                  isActive
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900 border border-transparent"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    isActive ? "text-emerald-400" : "text-zinc-500"
                  }`}
                />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Rol Göstergesi & Oturum Durumu */}
        <div className="flex items-center gap-2.5">
          {session ? (
            <div className="flex items-center gap-2">
              {(() => {
                const badge = getRoleBadge(session.role);
                const BadgeIcon = badge.icon;
                return (
                  <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium ${badge.color}`}>
                    <BadgeIcon className="w-3 h-3" />
                    <span>{badge.label}</span>
                  </div>
                );
              })()}

              <button
                onClick={handleLogout}
                title="Oturumu Kapat"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-red-400 hover:border-red-900/50 text-xs transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Çıkış</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 text-xs font-semibold hover:bg-zinc-800 hover:text-white transition-colors"
            >
              <LogIn className="w-3.5 h-3.5 text-emerald-400" />
              <span>Giriş Yap</span>
            </Link>
          )}

          <Link
            href="/analyze"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500 text-black text-xs font-bold hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Hemen Test Et</span>
          </Link>
        </div>

      </div>
    </header>
  );
};
