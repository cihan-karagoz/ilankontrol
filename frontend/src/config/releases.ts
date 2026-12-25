export const RELEASE_CONFIG = {
  /**
   * GitHub repository in "owner/repo" format.
   * Can be overridden via NEXT_PUBLIC_GITHUB_REPO in .env.local / Vercel / Render,
   * or live in the browser via ?repo=owner/repo
   */
  githubRepo: process.env.NEXT_PUBLIC_GITHUB_REPO || "KULLANICI_ADIN/ilankontrol",

  /** Expected asset filenames published to GitHub Releases */
  assets: {
    android: "IlanKontrol-Android.apk",
    windows: "IlanKontrol-Windows.zip",
    ios: "IlanKontrol-iOS.ipa",
  },

  /** Fallback display version before GitHub API responds */
  fallbackVersion: "v1.0.0",
} as const;

export function isPlaceholderRepo(repo: string): boolean {
  return !repo || repo.includes("KULLANICI_ADIN");
}

export function getLatestReleaseApiUrl(repo: string): string {
  return `https://api.github.com/repos/${repo}/releases/latest`;
}

export function getDirectDownloadUrl(repo: string, assetName: string): string {
  return `https://github.com/${repo}/releases/latest/download/${assetName}`;
}

export function getReleasesPageUrl(repo: string): string {
  return `https://github.com/${repo}/releases`;
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return "—";
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}
