const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  // 保存文件对话框
  saveFileDialog: (options) => ipcRenderer.invoke('save-file-dialog', options),

  // 打开文件对话框
  openFileDialog: (options) => ipcRenderer.invoke('open-file-dialog', options),

  // 平台信息
  platform: process.platform,

  // 版本信息
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron
  }
})
