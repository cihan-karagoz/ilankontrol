const { contextBridge, ipcRenderer } = require("electron");

// Güvenli kısıtlı köprü (contextIsolation: true, nodeIntegration: false)
contextBridge.exposeInMainWorld("electronAPI", {
  isDesktop: true,
  platform: process.platform,
  version: "1.0.0",
});
