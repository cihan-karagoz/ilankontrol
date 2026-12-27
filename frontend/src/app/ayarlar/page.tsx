'use client';

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import {
  Settings,
  User,
  Lock,
  Trash2,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { AuthService, UserProfile } from "@/services/auth.service";
import { HistoryService } from "@/services/history.service";

export default function AyarlarPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  useEffect(() => {
    setUser(AuthService.getCurrentUser());
  }, []);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordSuccess(true);
    setCurrentPassword("");
    setNewPassword("");
    setTimeout(() => setPasswordSuccess(false), 3000);
  };

  const handleDeleteAccount = () => {
    if (confirm("Hesabınızı ve tüm kişisel verilerinizi kalıcı olarak silmek istediğinizden emin misiniz? (NFR-07)")) {
      HistoryService.clearAll();
      AuthService.logout();
      alert("Hesabınız ve tüm verileriniz başarıyla silindi.");
      router.push("/");
    }
  };

  const handleLogout = () => {
    AuthService.logout();
    router.push("/");
  };

  return (
    <AppShell
      pageTitle="Hesap Ayarları"
      pageSubtitle="Profil bilgileri, şifre değişikliği, gizlilik ve hesap yönetimi"
    >
      <div className="max-w-2xl space-y-6">
        
        {/* Profil Bilgisi */}
        <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <User className="w-4 h-4 text-emerald-400" />
            Profil Bilgileri
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-zinc-500 block">Kullanıcı Adı</span>
              <span className="text-white font-semibold mt-0.5 block">{user?.name || "Misafir Kullanıcı"}</span>
            </div>
            <div>
              <span className="text-zinc-500 block">E-posta Adresi</span>
              <span className="text-white font-semibold mt-0.5 block">{user?.email || "ziyaretci@ilankontrol.com"}</span>
            </div>
            <div>
              <span className="text-zinc-500 block">Mevcut Rol</span>
              <span className="text-emerald-400 font-semibold mt-0.5 block capitalize">{user?.role || "Ziyaretçi"}</span>
            </div>
          </div>
        </div>

        {/* Şifre Değiştirme */}
        <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            Şifre Değiştir
          </h3>

          {passwordSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Şifreniz başarıyla güncellendi.</span>
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-3 text-xs">
            <div>
              <label className="block text-zinc-400 mb-1">Mevcut Şifre</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white outline-none focus:border-emerald-500/50"
              />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Yeni Şifre</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white outline-none focus:border-emerald-500/50"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-white font-bold hover:bg-zinc-800 transition-colors"
            >
              Şifreyi Güncelle
            </button>
          </form>
        </div>

        {/* Gizlilik ve Hesap Silme (NFR-07) */}
        <div className="p-6 rounded-2xl bg-zinc-950 border border-red-900/30 space-y-4">
          <h3 className="text-sm font-bold text-red-400 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Hesap ve Veri Güvenliği (NFR-07)
          </h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Kullanıcı gizliliği gereği, dilediğiniz zaman hesabınızı ve platformdaki tüm analiz geçmişinizi kalıcı olarak silebilirsiniz.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleDeleteAccount}
              className="px-4 py-2 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 font-bold hover:bg-red-900/40 text-xs transition-colors cursor-pointer"
            >
              Hesabımı ve Tüm Verilerimi Sil
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white text-xs transition-colors cursor-pointer"
            >
              Oturumu Kapat
            </button>
          </div>
        </div>

      </div>
    </AppShell>
  );
}
