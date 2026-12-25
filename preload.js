const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('chatManager', {
  isElectron: true,
  clearModelData: (url) => ipcRenderer.invoke('clear-model-data', url)
});
