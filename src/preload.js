const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('koyi', {
  show: id => ipcRenderer.send('show-site', id),
  nav: action => ipcRenderer.send('nav', action)
});
