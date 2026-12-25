const { app, BrowserWindow, session, ipcMain, Menu } = require('electron');
const path = require('path');

function createWindow() {
  const iconPath = path.join(__dirname, 'assets', 'app-icon.ico');
  const win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1120,
    minHeight: 700,
    backgroundColor: '#f7f8fa',
    title: 'AI Chat Manager',
    icon: iconPath,
    webPreferences: {
      partition: 'persist:ai-chat-manager',
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true,
      sandbox: true
    }
  });
  win.setIcon(iconPath);
  win.loadFile('index.html');
}

ipcMain.handle('clear-model-data', async (_event, modelUrl) => {
  try {
    const parsed = new URL(modelUrl);
    const store = session.fromPartition('persist:ai-chat-manager');
    const cookies = await store.cookies.get({ domain: parsed.hostname });
    await Promise.all(cookies.map((cookie) => {
      const protocol = cookie.secure ? 'https' : 'http';
      const host = cookie.domain?.replace(/^\./, '') || parsed.hostname;
      return store.cookies.remove(`${protocol}://${host}${cookie.path || '/'}`, cookie.name);
    }));
    return { ok: true, count: cookies.length };
  } catch (error) {
    return { ok: false, message: error.message };
  }
});

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  app.setAppUserModelId('com.aichatmanager.app');
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
