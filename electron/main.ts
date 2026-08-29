import { app, BrowserWindow } from 'electron';
import path from 'node:path';
import { createContainer } from './container';
import { registerIpcHandlers } from './ipc/registerIpcHandlers';
import { registerLocalFileProtocolHandler, registerLocalFileSchemeAsPrivileged } from './localFileProtocol';

const isDev = !app.isPackaged;

registerLocalFileSchemeAsPrivileged();

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    backgroundColor: '#14161a',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      // V8 sandbox restricts preload's `require` to Electron's built-in allowlist,
      // which breaks our multi-file preload (it imports shared/ipc, shared/types).
      // contextIsolation + nodeIntegration:false already keep the renderer sandboxed
      // from Node/Electron APIs; only contextBridge-exposed `window.api` is reachable.
      sandbox: false,
    },
  });

  mainWindow.once('ready-to-show', () => mainWindow?.show());
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  registerLocalFileProtocolHandler();

  const container = createContainer(app.getPath('userData'));
  registerIpcHandlers(container, () => mainWindow);

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
