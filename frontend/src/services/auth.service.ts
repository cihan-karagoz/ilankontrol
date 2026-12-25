export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: "visitor" | "user" | "moderator" | "admin";
  created_at?: string;
  token?: string;
  is_verified?: boolean;
}

export interface LoginError extends Error {
  locked?: boolean;
  attemptsLeft?: number;
  remainingSeconds?: number;
}

const AUTH_STORAGE_KEY = "ilankontrol_auth";

export const AuthService = {
  getCurrentUser(): UserProfile | null {
    if (typeof window === "undefined") return null;
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  },

  setCurrentUser(user: UserProfile) {
    if (typeof window === "undefined") return;
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    window.dispatchEvent(new Event("storage"));
  },

  logout() {
    if (typeof window === "undefined") return;
    localStorage.removeItem(AUTH_STORAGE_KEY);
    window.dispatchEvent(new Event("storage"));
  },

  async login(email: string, password: string): Promise<UserProfile> {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const err: LoginError = new Error(
        data.detail || data.error || "Geçersiz e-posta adresi veya şifre."
      );
      err.locked = Boolean(data.locked || res.status === 423);
      err.attemptsLeft = typeof data.attempts_left === "number" ? data.attempts_left : undefined;
      err.remainingSeconds = typeof data.remaining_seconds === "number" ? data.remaining_seconds : undefined;
      throw err;
    }

    const profile: UserProfile = {
      id: data.user.id,
      email: data.user.email,
      name:
        data.user.full_name ||
        data.user.name ||
        (data.user.role === "admin"
          ? "Sistem Yöneticisi"
          : data.user.role === "moderator"
          ? "Moderatör Yetkilisi"
          : "Kullanıcı"),
      role: data.user.role,
      token: data.access_token,
      is_verified: data.user.is_verified,
      created_at: data.user.created_at,
    };

    this.setCurrentUser(profile);
    return profile;
  },

  async requestPasswordReset(
    email: string,
    fullName?: string
  ): Promise<{ status: string; message: string; dev_code?: string }> {
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        full_name: fullName?.trim() || undefined,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || "Şifre sıfırlama kodu gönderilemedi.");
    }
    return data;
  },

  async verifyResetCode(
    email: string,
    code: string
  ): Promise<{ status: string; message: string }> {
    const res = await fetch("/api/auth/verify-reset-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        code: code.trim(),
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || "Doğrulama kodu hatalı.");
    }
    return data;
  },

  async resetPassword(
    email: string,
    code: string,
    newPassword: string
  ): Promise<{ status: string; message: string }> {
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        code: code.trim(),
        new_password: newPassword,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || "Şifre güncellenemedi.");
    }
    return data;
  },

  async sendVerificationCode(data: {
    email: string;
    full_name?: string;
    password?: string;
  }): Promise<{ status: string; message: string; dev_code?: string }> {
    const res = await fetch("/api/auth/send-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(body.detail || "Doğrulama kodu gönderilemedi.");
    }
    return body;
  },

  async verifyCodeAndRegister(data: {
    email: string;
    code: string;
    full_name?: string;
  }): Promise<UserProfile> {
    const res = await fetch("/api/auth/verify-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(body.detail || "Kod doğrulanamadı.");
    }

    const profile: UserProfile = {
      id: body.user.id,
      email: body.user.email,
      name: body.user.full_name || body.user.name || data.full_name || "Kullanıcı",
      role: body.user.role || "user",
      token: body.access_token,
      is_verified: true,
      created_at: body.user.created_at || new Date().toISOString(),
    };

    this.setCurrentUser(profile);
    return profile;
  },
};
