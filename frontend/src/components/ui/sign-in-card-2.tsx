'use client'
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { Mail, Lock, Eye, EyeClosed, ArrowRight, ShieldCheck, AlertCircle, ShieldAlert } from 'lucide-react';
import { cn } from "@/lib/utils";
import { AuthService, LoginError } from "@/services/auth.service";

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
  );
}

export interface SignInCardProps {
  onSuccess?: (role: string, email: string) => void;
}

const REMEMBER_EMAIL_KEY = "ilankontrol_remembered_email";
const LOGIN_LOCK_KEY = "ilankontrol_login_lock";

function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function Component({ onSuccess }: SignInCardProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);
  const [lockRemainingSeconds, setLockRemainingSeconds] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(false);

  const isLocked = lockRemainingSeconds > 0;

  // Hatırlanan e-postayı ve varsa aktif kilit süresini geri yükle
  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedEmail = localStorage.getItem(REMEMBER_EMAIL_KEY);
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }

    try {
      const rawLock = localStorage.getItem(LOGIN_LOCK_KEY);
      if (rawLock) {
        const parsed = JSON.parse(rawLock) as { email: string; unlockAt: number };
        const rem = Math.ceil((parsed.unlockAt - Date.now()) / 1000);
        if (rem > 0 && (!savedEmail || parsed.email === savedEmail.trim().toLowerCase())) {
          setEmail(parsed.email);
          setLockRemainingSeconds(rem);
          setAttemptsLeft(0);
          setError("4 kez hatalı şifre denemesi nedeniyle giriş geçici olarak kilitlendi.");
        } else if (rem <= 0) {
          localStorage.removeItem(LOGIN_LOCK_KEY);
        }
      }
    } catch {
      localStorage.removeItem(LOGIN_LOCK_KEY);
    }
  }, []);

  // Kilit geri sayım sayacı
  useEffect(() => {
    if (lockRemainingSeconds <= 0) return;
    const interval = setInterval(() => {
      setLockRemainingSeconds((prev) => {
        if (prev <= 1) {
          if (typeof window !== "undefined") {
            localStorage.removeItem(LOGIN_LOCK_KEY);
          }
          setError("");
          setAttemptsLeft(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [lockRemainingSeconds > 0]);

  // 3D kart hareketi
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useTransform(mouseY, [-300, 300], [8, -8]);
  const rotateY = useTransform(mouseX, [-300, 300], [-8, 8]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleEmailChange = (val: string) => {
    setEmail(val);
    // Farklı bir e-postaya geçilirse yerel kilit UI'ını kontrol et (sunucu yine kendi doğrulamasını yapar)
    if (typeof window !== "undefined") {
      try {
        const rawLock = localStorage.getItem(LOGIN_LOCK_KEY);
        if (rawLock) {
          const parsed = JSON.parse(rawLock) as { email: string; unlockAt: number };
          const rem = Math.ceil((parsed.unlockAt - Date.now()) / 1000);
          if (parsed.email === val.trim().toLowerCase() && rem > 0) {
            setLockRemainingSeconds(rem);
            setAttemptsLeft(0);
          } else {
            setLockRemainingSeconds(0);
            setAttemptsLeft(null);
            setError("");
          }
        }
      } catch {
        // ignore
      }
    }
  };

  const handleLoginSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isLocked) return;
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Lütfen e-posta adresinizi ve şifrenizi girin.");
      return;
    }

    setIsLoading(true);
    try {
      const user = await AuthService.login(trimmedEmail, password);

      if (typeof window !== "undefined") {
        localStorage.removeItem(LOGIN_LOCK_KEY);
        if (rememberMe) {
          localStorage.setItem(REMEMBER_EMAIL_KEY, trimmedEmail);
        } else {
          localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      }
      setAttemptsLeft(null);
      setLockRemainingSeconds(0);

      if (onSuccess) {
        onSuccess(user.role, user.email);
      } else {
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
    } catch (err: any) {
      const loginErr = err as LoginError;
      setError(loginErr.message || "Geçersiz e-posta adresi veya şifre.");

      if (typeof loginErr.attemptsLeft === "number") {
        setAttemptsLeft(loginErr.attemptsLeft);
      }

      if (loginErr.locked) {
        const remSec = loginErr.remainingSeconds || 15 * 60;
        setLockRemainingSeconds(remSec);
        setAttemptsLeft(0);
        setPassword("");
        if (typeof window !== "undefined") {
          localStorage.setItem(
            LOGIN_LOCK_KEY,
            JSON.stringify({
              email: trimmedEmail.toLowerCase(),
              unlockAt: Date.now() + remSec * 1000,
            })
          );
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-black relative overflow-hidden flex items-center justify-center p-4">
      {/* Arka plan efektleri */}
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/40 via-zinc-950 to-black" />
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-[120vh] h-[60vh] rounded-b-[50%] bg-emerald-500/10 blur-[90px]" />
      <motion.div
        className="absolute top-0 left-1/2 transform -translate-x-1/2 w-[100vh] h-[60vh] rounded-b-full bg-emerald-400/10 blur-[70px]"
        animate={{
          opacity: [0.15, 0.3, 0.15],
          scale: [0.98, 1.02, 0.98],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          repeatType: "mirror",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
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
            {/* Üst hareketli ışık çizgisi */}
            <div className="absolute -inset-[1px] rounded-2xl overflow-hidden pointer-events-none">
              <motion.div
                className={`absolute top-0 left-0 h-[3px] w-[50%] bg-gradient-to-r from-transparent ${
                  isLocked ? "via-red-500" : "via-emerald-400"
                } to-transparent opacity-70`}
                animate={{
                  left: ["-50%", "100%"],
                  opacity: [0.3, 0.7, 0.3],
                }}
                transition={{
                  left: { duration: 2.5, ease: "easeInOut", repeat: Infinity, repeatDelay: 1 },
                  opacity: { duration: 1.2, repeat: Infinity, repeatType: "mirror" },
                }}
              />
            </div>

            {/* Ana giriş kartı */}
            <div className="relative bg-zinc-950/90 backdrop-blur-2xl rounded-2xl p-6 md:p-8 border border-zinc-800 shadow-2xl overflow-hidden">
              {/* Logo ve başlık */}
              <div className="text-center space-y-1.5 mb-6">
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", duration: 0.8 }}
                  className={`mx-auto w-12 h-12 rounded-2xl flex items-center justify-center relative shadow-lg ${
                    isLocked
                      ? "bg-gradient-to-tr from-red-500 to-amber-500 shadow-red-500/20"
                      : "bg-gradient-to-tr from-emerald-500 to-cyan-500 shadow-emerald-500/20"
                  }`}
                >
                  {isLocked ? (
                    <ShieldAlert className="w-6 h-6 text-black stroke-[2.5]" />
                  ) : (
                    <ShieldCheck className="w-6 h-6 text-black stroke-[2.5]" />
                  )}
                </motion.div>

                <h1 className="text-2xl font-black tracking-tight text-white">
                  İlanKontrol <span className={isLocked ? "text-red-400" : "text-emerald-400"}>Giriş</span>
                </h1>

                <p className="text-zinc-400 text-xs">
                  Kayıtlı hesap bilgilerinizle güvenli oturum açın
                </p>
              </div>

              {/* Hesap Kilitli Uyarısı (4 Hatalı Deneme) */}
              {isLocked && (
                <div className="p-3.5 mb-4 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold flex items-center gap-1.5 text-red-400">
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      Giriş Geçici Olarak Kilitlendi
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-red-500/20 font-mono font-bold text-red-200">
                      {formatCountdown(lockRemainingSeconds)}
                    </span>
                  </div>
                  <p className="text-[11px] text-red-200/80 leading-relaxed">
                    4 kez hatalı şifre denemesi yapıldığı için şifre girişi güvenlik amacıyla kapatıldı. Süre dolunca tekrar deneyebilir veya şifrenizi sıfırlayabilirsiniz.
                  </p>
                  <Link
                    href="/sifremi-unuttum"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 hover:text-emerald-300 hover:underline pt-0.5"
                  >
                    <span>Şifremi Unuttum ile Kilidi Kaldır</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              )}

              {/* Standart Hata Bildirimi (Kalan Deneme Hakkı ile) */}
              {error && !isLocked && (
                <div className="p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs space-y-1.5">
                  <div className="font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                  {attemptsLeft !== null && attemptsLeft > 0 && (
                    <div className="flex items-center gap-1.5 pl-6">
                      {[1, 2, 3, 4].map((idx) => (
                        <div
                          key={idx}
                          className={`h-1.5 flex-1 rounded-full ${
                            idx <= 4 - attemptsLeft ? "bg-red-500" : "bg-zinc-800"
                          }`}
                        />
                      ))}
                      <span className="text-[10px] font-bold text-amber-400 ml-1">
                        {attemptsLeft}/4 hak
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Giriş Formu */}
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-3">
                  {/* E-posta */}
                  <div>
                    <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                      E-posta Adresi
                    </label>
                    <div className="relative">
                      <Mail
                        className={`absolute left-3 top-3 w-4 h-4 transition-colors ${
                          focusedInput === "email" ? "text-emerald-400" : "text-zinc-500"
                        }`}
                      />
                      <Input
                        type="email"
                        placeholder="ornek@ilankontrol.com"
                        value={email}
                        required
                        autoComplete="email"
                        onChange={(e) => handleEmailChange(e.target.value)}
                        onFocus={() => setFocusedInput("email")}
                        onBlur={() => setFocusedInput(null)}
                        className="w-full bg-zinc-900/80 border-zinc-800 focus:border-emerald-500/50 text-white placeholder:text-zinc-500 h-10 pl-10 pr-3 rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  {/* Şifre */}
                  <div>
                    <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                      Şifre
                    </label>
                    <div className="relative">
                      <Lock
                        className={`absolute left-3 top-3 w-4 h-4 transition-colors ${
                          isLocked
                            ? "text-red-500/60"
                            : focusedInput === "password"
                            ? "text-emerald-400"
                            : "text-zinc-500"
                        }`}
                      />
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder={isLocked ? "Giriş geçici olarak kilitlendi" : "Şifrenizi girin"}
                        value={password}
                        required
                        disabled={isLocked}
                        autoComplete="current-password"
                        onChange={(e) => setPassword(e.target.value)}
                        onFocus={() => setFocusedInput("password")}
                        onBlur={() => setFocusedInput(null)}
                        className="w-full bg-zinc-900/80 border-zinc-800 focus:border-emerald-500/50 text-white placeholder:text-zinc-500 h-10 pl-10 pr-10 rounded-xl text-xs disabled:opacity-45 disabled:cursor-not-allowed"
                      />
                      {!isLocked && (
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label="Şifreyi göster veya gizle"
                          className="absolute right-3 top-3 cursor-pointer"
                        >
                          {showPassword ? (
                            <Eye className="w-4 h-4 text-zinc-400 hover:text-white" />
                          ) : (
                            <EyeClosed className="w-4 h-4 text-zinc-400 hover:text-white" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Beni hatırla & Şifremi unuttum */}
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

                  <Link
                    href="/sifremi-unuttum"
                    className="text-xs text-emerald-400 hover:text-emerald-300 hover:underline transition-colors font-medium"
                  >
                    Şifremi unuttum
                  </Link>
                </div>

                {/* Giriş Butonu */}
                <motion.button
                  whileHover={isLocked ? {} : { scale: 1.01 }}
                  whileTap={isLocked ? {} : { scale: 0.99 }}
                  type="submit"
                  disabled={isLoading || isLocked}
                  className="w-full relative group/button mt-4 cursor-pointer disabled:cursor-not-allowed"
                >
                  <div
                    className={`h-10 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-lg ${
                      isLocked
                        ? "bg-zinc-800 text-zinc-400 border border-zinc-700 shadow-none"
                        : "bg-emerald-500 text-black hover:bg-emerald-400 shadow-emerald-500/20"
                    }`}
                  >
                    <AnimatePresence mode="wait">
                      {isLoading ? (
                        <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      ) : isLocked ? (
                        <span className="flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" />
                          Giriş Kilitlendi ({formatCountdown(lockRemainingSeconds)})
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5">
                          Giriş Yap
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
                <Link
                  href="/kayit"
                  className="text-emerald-400 hover:text-emerald-300 hover:underline font-semibold cursor-pointer"
                >
                  Yeni Hesap Oluştur
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default Component;
