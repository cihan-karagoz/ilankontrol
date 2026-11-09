export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: "visitor" | "user" | "moderator" | "admin";
  created_at?: string;
  token?: string;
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
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const data = await res.json();
        const profile: UserProfile = {
          id: data.user.id,
          email: data.user.email,
          name: data.user.name || (data.user.role === "admin" ? "Sistem Yöneticisi" : data.user.role === "moderator" ? "Moderatör Yetkilisi" : "Kullanıcı"),
          role: data.user.role,
          token: data.access_token,
          created_at: data.user.created_at
        };
        this.setCurrentUser(profile);
        return profile;
      }
    } catch (e) {
      console.warn("Auth API bağlantı hatası, yerel profile geçiliyor:", e);
    }

    // Fallback Doğrulama
    let role: "visitor" | "user" | "moderator" | "admin" = "user";
    if (email.includes("admin")) role = "admin";
    else if (email.includes("moderator") || email.includes("mod")) role = "moderator";
    else if (email.includes("ziyaretci") || email.includes("visitor")) role = "visitor";

    const profile: UserProfile = {
      id: Math.random().toString(36).substring(7),
      email,
      name:
        role === "admin"
          ? "Sistem Yöneticisi"
          : role === "moderator"
          ? "Moderatör Yetkilisi"
          : role === "visitor"
          ? "Misafir Ziyaretçi"
          : "Kayıtlı Kullanıcı",
      role,
      created_at: new Date().toISOString(),
    };

    this.setCurrentUser(profile);
    return profile;
  },

  async register(name: string, email: string, password: string): Promise<UserProfile> {
    const profile: UserProfile = {
      id: Math.random().toString(36).substring(7),
      email,
      name,
      role: "user",
      created_at: new Date().toISOString(),
    };
    this.setCurrentUser(profile);
    return profile;
  },
};
