const { app, BrowserWindow, shell, Menu } = require("electron");
const fs = require("fs");
const path = require("path");

function getWebAppUrl() {
  if (process.env.WEB_APP_URL && process.env.WEB_APP_URL.trim()) {
    return process.env.WEB_APP_URL.trim().replace(/\/+$/, "");
  }
  try {
    const raw = fs.readFileSync(path.join(__dirname, "config.json"), "utf8");
    const parsed = JSON.parse(raw);
    if (parsed.webAppUrl) {
      return String(parsed.webAppUrl).trim().replace(/\/+$/, "");
    }
  } catch (_) {}
  return "https://ilankontrol.vercel.app";
}

const APP_URL = getWebAppUrl();
let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 640,
    title: "İlanKontrol",
    icon: path.join(__dirname, "icon.ico"),
    backgroundColor: "#000000",
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  // Minimal Alt-menu for reload / home
  const menu = Menu.buildFromTemplate([
    {
      label: "İlanKontrol",
      submenu: [
        { label: "Ana Sayfa", click: () => mainWindow && mainWindow.loadURL(APP_URL) },
        { label: "Yenile", accelerator: "CmdOrCtrl+R", click: () => mainWindow && mainWindow.reload() },
        { type: "separator" },
        { label: "Çıkış", accelerator: "Alt+F4", role: "quit" },
      ],
    },
  ]);
  Menu.setApplicationMenu(menu);

  // Open external websites (company career portals, GitHub) in default browser
  const appOrigin = new URL(APP_URL).origin;
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    try {
      if (new URL(url).origin !== appOrigin) {
        shell.openExternal(url);
        return { action: "deny" };
      }
    } catch (_) {}
    return { action: "allow" };
  });

  // Clean dark Turkish offline fallback
  mainWindow.webContents.on("did-fail-load", (_event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    if (!isMainFrame || errorCode === -3) return;
    const html = `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8" />
        <title>İlanKontrol — Bağlantı Hatası</title>
        <style>
          body { margin:0; background:#050507; color:#f4f4f5; font-family:-apple-system,Segoe UI,sans-serif; display:grid; place-items:center; height:100vh; }
          .box { max-width:420px; background:#0f0f12; border:1px solid #27272a; border-radius:20px; padding:28px; text-align:center; }
          h2 { margin:0 0 8px; font-size:20px; }
          p { margin:0 0 18px; color:#a1a1aa; font-size:13px; line-height:1.5; }
          code { display:block; background:#18181b; padding:8px; border-radius:10px; color:#34d399; font-size:12px; margin-bottom:18px; word-break:break-all; }
          button { background:#10b981; color:#000; border:none; border-radius:12px; padding:12px 22px; font-weight:800; font-size:13px; cursor:pointer; }
        </style>
      </head>
      <body>
        <div class="box">
          <h2>İlanKontrol Bağlanamadı</h2>
          <p>Web uygulamasına ulaşılamadı (${errorDescription || "Bağlantı hatası"}). İnternet bağlantınızı kontrol edip tekrar deneyin.</p>
          <code>${validatedURL || APP_URL}</code>
          <button onclick="location.href='${APP_URL}'">Yeniden Dene</button>
        </div>
      </body>
      </html>`;
    mainWindow.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(html));
  });

  mainWindow.loadURL(APP_URL);
}

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
