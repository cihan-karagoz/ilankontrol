'use client';

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShieldCheck,
  LayoutDashboard,
  Sparkles,
  History,
  Settings,
  Flag,
  Cpu,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Bell,
  User,
  ShieldAlert,
  ArrowRight,
  Info,
  ExternalLink,
} from "lucide-react";
import { AuthService, UserProfile } from "@/services/auth.service";
import { CONFIG } from "@/lib/config";

interface AppShellProps {
  children: React.ReactNode;
  pageTitle: string;
  pageSubtitle?: string;
}

export function AppShell({ children, pageTitle, pageSubtitle }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const user = AuthService.getCurrentUser();
    setCurrentUser(user);

    const handleStorage = () => {
      setCurrentUser(AuthService.getCurrentUser());
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const handleLogout = () => {
    AuthService.logout();
    router.push("/");
  };

  const isModerator = currentUser?.role === "moderator" || currentUser?.role === "admin";
  const isAdmin = currentUser?.role === "admin";

  // Sidebar linkleri (Şartnameye tam uyumlu)
  const navItems = [
    { href: "/panel", label: "Genel Bakış", icon: LayoutDashboard },
    { href: "/analiz", label: "İlan Analiz Et", icon: Sparkles },
    { href: "/gecmisim", label: "Analiz Geçmişim", icon: History },
    ...(isModerator
      ? [
          {
            href: "/moderasyon",
            label: "Moderasyon Merkezi",
            icon: Flag,
            badge: "Moderatör",
          },
        ]
      : []),
    ...(isAdmin
      ? [
          {
            href: "/yonetim",
            label: "Model Yönetimi",
            icon: Cpu,
            badge: "Admin",
          },
        ]
      : []),
    { href: "/ayarlar", label: "Ayarlar", icon: Settings },
  ];

  const getRoleLabel = (role?: string) => {
    switch (role) {
      case "admin":
        return { name: "Yönetici", color: "bg-purple-500/20 text-purple-300 border-purple-500/30" };
      case "moderator":
        return { name: "Moderatör", color: "bg-amber-500/20 text-amber-300 border-amber-500/30" };
      case "user":
        return { name: "Kayıtlı Kullanıcı", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" };
      default:
        return { name: "Ziyaretçi", color: "bg-zinc-800 text-zinc-400 border-zinc-700" };
    }
  };

  const roleInfo = getRoleLabel(currentUser?.role);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-300">
      
      {/* Üst Çubuk (Top Navigation Bar) */}
      <header className="sticky top-0 z-40 w-full h-16 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md px-4 md:px-6 flex items-center justify-between">
        
        {/* Sol: Logo + Mobil Menü Butonu */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-5 h-5 text-black stroke-[2.5]" />
            </div>
            <span className="font-extrabold text-base tracking-tight text-white hidden sm:inline-block">
              İlanKontrol
            </span>
          </Link>

          {/* Sayfa Başlığı / Breadcrumb */}
          <div className="hidden lg:flex items-center gap-2 pl-4 border-l border-zinc-800 text-xs">
            <span className="text-zinc-500">Platform</span>
            <span className="text-zinc-600">/</span>
            <span className="font-bold text-zinc-200">{pageTitle}</span>
          </div>
        </div>

        {/* Sağ: Demo Modu Rozeti + Kullanıcı Bilgisi + Çıkış */}
        <div className="flex items-center gap-3">
          
          {/* Demo Modu Göstergesi */}
          {CONFIG.USE_MOCK_DATA && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
              <span>Demo Modu Aktif</span>
            </div>
          )}

          {/* Kullanıcı Rozeti */}
          {isClient && currentUser ? (
            <div className="flex items-center gap-2.5">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-xs font-semibold text-white leading-tight">
                  {currentUser.name}
                </span>
                <span className="text-[10px] text-zinc-400 font-mono">
                  {currentUser.email}
                </span>
              </div>

              <div className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${roleInfo.color}`}>
                {roleInfo.name}
              </div>

              <button
                onClick={handleLogout}
                title="Oturumu Kapat"
                className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-red-400 hover:border-red-900/50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/giris"
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500 text-black text-xs font-bold hover:bg-emerald-400 transition-colors"
            >
              Giriş Yap
            </Link>
          )}

        </div>
      </header>

      {/* Ana Gövde: Sidebar + İçerik Alanı */}
      <div className="flex-1 flex w-full">
        
        {/* Masaüstü Sol Kenar Çubuğu (Collapsible Left Sidebar) */}
        <aside
          className={`hidden md:flex flex-col justify-between border-r border-zinc-800 bg-zinc-950 transition-all duration-300 ${
            isSidebarCollapsed ? "w-16" : "w-64"
          }`}
        >
          {/* Menü Linkleri */}
          <div className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                    isActive
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                      : "text-zinc-400 hover:text-white hover:bg-zinc-900 border border-transparent"
                  }`}
                  title={isSidebarCollapsed ? item.label : undefined}
                >
                  <Icon
                    className={`w-4 h-4 flex-shrink-0 ${
                      isActive ? "text-emerald-400" : "text-zinc-500 group-hover:text-zinc-300"
                    }`}
                  />
                  {!isSidebarCollapsed && (
                    <div className="flex-1 flex items-center justify-between">
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 font-mono">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Alt: Daraltma Butonu */}
          <div className="p-3 border-t border-zinc-800/80">
            <button
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="w-full flex items-center justify-center p-2 rounded-xl text-zinc-500 hover:text-white hover:bg-zinc-900 transition-colors text-xs"
              title={isSidebarCollapsed ? "Genişlet" : "Daralt"}
            >
              {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <div className="flex items-center gap-2"><ChevronLeft className="w-4 h-4" /><span>Menüyü Daralt</span></div>}
            </button>
          </div>
        </aside>

        {/* Mobil Navigasyon Çekmecesi */}
        {isMobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col p-4">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <span className="font-bold text-white text-sm">Menü</span>
              <button onClick={() => setIsMobileMenuOpen(false)} className="p-1 text-zinc-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="py-4 space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold ${
                      isActive
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "text-zinc-300 hover:bg-zinc-900"
                    }`}
                  >
                    <Icon className="w-5 h-5 text-emerald-400" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Ana İçerik Konteyneri */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-8 py-8 space-y-6">
          {pageSubtitle && (
            <div className="flex flex-col gap-1 pb-4 border-b border-zinc-900">
              <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                {pageTitle}
              </h1>
              <p className="text-xs md:text-sm text-zinc-400">{pageSubtitle}</p>
            </div>
          )}
          {children}
        </main>

      </div>

      {/* Alt Bilgi (Footer) */}
      <footer className="w-full border-t border-zinc-900 bg-black py-4 px-4 md:px-8 text-center text-xs text-zinc-500">
        <span>İlanKontrol v1.0 — Software Engineering | Beyza Nur Kurt · Merve Erkan · Beyzanur Özkan · Cihan Karagöz | Danışman: Dr. Mehmet Said Nur Yağmahan</span>
      </footer>

    </div>
  );
}
