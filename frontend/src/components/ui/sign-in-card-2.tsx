'use client'
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { Mail, Lock, Eye, EyeClosed, ArrowRight, ShieldCheck, UserCheck, ShieldAlert, Cpu } from 'lucide-react';
import { cn } from "@/lib/utils"
import { AuthService } from "@/services/auth.service"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export interface SignInCardProps {
  onSuccess?: (role: string, email: string) => void;
}

export function Component({ onSuccess }: SignInCardProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"user" | "moderator" | "admin" | "visitor">("user");
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // For 3D card effect - increased rotation range for more pronounced 3D effect
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useTransform(mouseY, [-300, 300], [10, -10]);
  const rotateY = useTransform(mouseX, [-300, 300], [-10, 10]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
    setMousePosition({ x: e.clientX, y: e.clientY });
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Hızlı Rol Seçimi (Test Kolaylığı)
  const handleSelectRolePreset = (role: "user" | "moderator" | "admin" | "visitor") => {
    setSelectedRole(role);
    if (role === "admin") {
      setEmail("admin@ilankontrol.com");
      setPassword("Admin123!");
    } else if (role === "moderator") {
      setEmail("moderator@ilankontrol.com");
      setPassword("Mod123!");
    } else if (role === "user") {
      setEmail("kullanici@ilankontrol.com");
      setPassword("User123!");
    } else {
      setEmail("ziyaretci@ilankontrol.com");
      setPassword("Visitor123!");
    }
  };

  const handleLoginSubmit = async (event?: React.FormEvent) => {
    if (event) event.preventDefault();
    setIsLoading(true);

    try {
      const user = await AuthService.login(email || "kullanici@ilankontrol.com", password || "User123!");
      setIsLoading(false);
      if (onSuccess) {
        onSuccess(user.role, user.email);
      } else {
        // Role göre doğrudan ilgili sayfaya yönlendir
        if (user.role === "moderator") {
          router.push("/moderasyon");
        } else if (user.role === "admin") {
          router.push("/yonetim");
        } else if (user.role === "visitor") {
          router.push("/analiz");
        } else {
          router.push("/panel");
        }
      }
    } catch (e) {
      setIsLoading(false);
      console.warn("Giriş işlemi tamamlanırken hata oluştu:", e);
    }
  };

  return (
    <div className="min-h-screen w-full bg-black relative overflow-hidden flex items-center justify-center p-4">
      {/* Background gradient effect - emerald & cyan theme for IlanKontrol */}
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/40 via-zinc-950 to-black" />
      
      {/* Subtle noise texture overlay */}
      <div className="absolute inset-0 opacity-[0.03] mix-blend-soft-light" 
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          backgroundSize: '200px 200px'
        }}
      />

      {/* Top radial glow */}
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-[120vh] h-[60vh] rounded-b-[50%] bg-emerald-500/10 blur-[90px]" />
      <motion.div 
        className="absolute top-0 left-1/2 transform -translate-x-1/2 w-[100vh] h-[60vh] rounded-b-full bg-emerald-400/10 blur-[70px]"
        animate={{ 
          opacity: [0.15, 0.3, 0.15],
          scale: [0.98, 1.02, 0.98]
        }}
        transition={{ 
          duration: 8, 
          repeat: Infinity,
          repeatType: "mirror"
        }}
      />

      {/* Animated glow spots */}
      <div className="absolute left-1/4 top-1/4 w-96 h-96 bg-white/5 rounded-full blur-[100px] animate-pulse opacity-40" />
      <div className="absolute right-1/4 bottom-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-[100px] animate-pulse delay-1000 opacity-40" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-md relative z-10"
        style={{ perspective: 1500 }}
      >
        <motion.div
          className="relative"
          style={{ rotateX, rotateY }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          whileHover={{ z: 10 }}
        >
          <div className="relative group">
            {/* Card glow effect */}
            <motion.div 
              className="absolute -inset-[1px] rounded-2xl opacity-0 group-hover:opacity-70 transition-opacity duration-700"
              animate={{
                boxShadow: [
                  "0 0 10px 2px rgba(16, 185, 129, 0.08)",
                  "0 0 18px 5px rgba(16, 185, 129, 0.15)",
                  "0 0 10px 2px rgba(16, 185, 129, 0.08)"
                ],
                opacity: [0.2, 0.4, 0.2]
              }}
              transition={{ 
                duration: 4, 
                repeat: Infinity, 
                ease: "easeInOut", 
                repeatType: "mirror" 
              }}
            />

            {/* Traveling light beam effect */}
            <div className="absolute -inset-[1px] rounded-2xl overflow-hidden pointer-events-none">
              <motion.div 
                className="absolute top-0 left-0 h-[3px] w-[50%] bg-gradient-to-r from-transparent via-emerald-400 to-transparent opacity-70"
                initial={{ filter: "blur(2px)" }}
                animate={{ 
                  left: ["-50%", "100%"],
                  opacity: [0.3, 0.7, 0.3],
                  filter: ["blur(1px)", "blur(2.5px)", "blur(1px)"]
                }}
                transition={{ 
                  left: { duration: 2.5, ease: "easeInOut", repeat: Infinity, repeatDelay: 1 },
                  opacity: { duration: 1.2, repeat: Infinity, repeatType: "mirror" },
                  filter: { duration: 1.5, repeat: Infinity, repeatType: "mirror" }
                }}
              />
            </div>

            {/* Glass card background */}
            <div className="relative bg-zinc-950/80 backdrop-blur-2xl rounded-2xl p-6 md:p-8 border border-zinc-800 shadow-2xl overflow-hidden">
              
              {/* Logo and header */}
              <div className="text-center space-y-1.5 mb-6">
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", duration: 0.8 }}
                  className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center relative shadow-lg shadow-emerald-500/20"
                >
                  <ShieldCheck className="w-6 h-6 text-black stroke-[2.5]" />
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-2xl font-black tracking-tight text-white"
                >
                  İlanKontrol <span className="text-emerald-400">Giriş</span>
                </motion.h1>
                
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-zinc-400 text-xs"
                >
                  Rolünüze uygun panele erişmek için oturum açın
                </motion.p>
              </div>

              {/* Hızlı Rol Seçim Butonları (4 Rol) */}
              <div className="mb-5 space-y-1.5">
                <span className="text-[11px] font-semibold text-zinc-400 block mb-1">
                  Hızlı Rol ile Test Et (Kademeli Giriş):
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleSelectRolePreset("user")}
                    className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all text-left ${
                      selectedRole === "user"
                        ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-850"
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <div>
                      <span className="font-bold block leading-none">Kayıtlı Kullanıcı</span>
                      <span className="text-[10px] text-zinc-500">Geçmiş & Rapor</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectRolePreset("moderator")}
                    className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all text-left ${
                      selectedRole === "moderator"
                        ? "bg-amber-500/20 border-amber-500/50 text-amber-300"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-850"
                    }`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                    <div>
                      <span className="font-bold block leading-none">Moderatör</span>
                      <span className="text-[10px] text-zinc-500">İhbar Kuyruğu</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectRolePreset("admin")}
                    className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all text-left ${
                      selectedRole === "admin"
                        ? "bg-purple-500/20 border-purple-500/50 text-purple-300"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-850"
                    }`}
                  >
                    <Cpu className="w-3.5 h-3.5 text-purple-400" />
                    <div>
                      <span className="font-bold block leading-none">Yönetici (Admin)</span>
                      <span className="text-[10px] text-zinc-500">Model Eğitimi</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectRolePreset("visitor")}
                    className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all text-left ${
                      selectedRole === "visitor"
                        ? "bg-blue-500/20 border-blue-500/50 text-blue-300"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-850"
                    }`}
                  >
                    <div className="w-3.5 h-3.5 rounded-full bg-blue-400/50" />
                    <div>
                      <span className="font-bold block leading-none">Ziyaretçi</span>
                      <span className="text-[10px] text-zinc-500">Anonim Analiz</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Login Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-3">
                  {/* Email Input */}
                  <div className="relative">
                    <Mail className={`absolute left-3 top-3 w-4 h-4 transition-colors ${
                      focusedInput === "email" ? 'text-emerald-400' : 'text-zinc-500'
                    }`} />
                    <Input
                      type="email"
                      placeholder="E-posta adresi"
                      value={email}
                      required
                      onChange={(e) => setEmail(e.target.value)}
                      onFocus={() => setFocusedInput("email")}
                      onBlur={() => setFocusedInput(null)}
                      className="w-full bg-zinc-900/80 border-zinc-800 focus:border-emerald-500/50 text-white placeholder:text-zinc-500 h-10 pl-10 pr-3 rounded-xl text-xs"
                    />
                  </div>

                  {/* Password Input */}
                  <div className="relative">
                    <Lock className={`absolute left-3 top-3 w-4 h-4 transition-colors ${
                      focusedInput === "password" ? 'text-emerald-400' : 'text-zinc-500'
                    }`} />
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Şifre"
                      value={password}
                      required
                      onChange={(e) => setPassword(e.target.value)}
                      onFocus={() => setFocusedInput("password")}
                      onBlur={() => setFocusedInput(null)}
                      className="w-full bg-zinc-900/80 border-zinc-800 focus:border-emerald-500/50 text-white placeholder:text-zinc-500 h-10 pl-10 pr-10 rounded-xl text-xs"
                    />
                    <div 
                      onClick={() => setShowPassword(!showPassword)} 
                      className="absolute right-3 top-3 cursor-pointer"
                    >
                      {showPassword ? (
                        <Eye className="w-4 h-4 text-zinc-400 hover:text-white" />
                      ) : (
                        <EyeClosed className="w-4 h-4 text-zinc-400 hover:text-white" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Remember me & Forgot password */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={() => setRememberMe(!rememberMe)}
                      className="h-3.5 w-3.5 rounded border border-zinc-700 bg-zinc-900 accent-emerald-500"
                    />
                    <span className="text-xs text-zinc-400 hover:text-zinc-300">Beni hatırla</span>
                  </label>
                  
                  <Link href="/login" className="text-xs text-zinc-400 hover:text-emerald-400 transition-colors">
                    Şifremi unuttum
                  </Link>
                </div>

                {/* Submit Button */}
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  type="submit"
                  disabled={isLoading}
                  className="w-full relative group/button mt-4 cursor-pointer"
                >
                  <div className="h-10 rounded-xl bg-emerald-500 text-black font-bold text-xs flex items-center justify-center gap-2 hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20">
                    <AnimatePresence mode="wait">
                      {isLoading ? (
                        <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <span className="flex items-center gap-1.5">
                          {selectedRole === "moderator" ? "Moderatör Paneline Gir" : selectedRole === "admin" ? "Yönetici Paneline Gir" : "Giriş Yap"}
                          <ArrowRight className="w-3.5 h-3.5 group-hover/button:translate-x-1 transition-transform" />
                        </span>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.button>
              </form>

              {/* Alt Bilgilendirme */}
              <div className="mt-6 pt-4 border-t border-zinc-900 text-center text-xs text-zinc-500">
                <span>Hesabınız yok mu? </span>
                <button
                  type="button"
                  onClick={() => handleSelectRolePreset("visitor")}
                  className="text-emerald-400 hover:underline font-semibold cursor-pointer"
                >
                  Ziyaretçi Olarak Devam Et
                </button>
              </div>

            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default Component;
