const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  askQuestion: (question) => ipcRenderer.invoke('ask-question', question),
});