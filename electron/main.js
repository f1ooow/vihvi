const { app, BrowserWindow, ipcMain, dialog, protocol } = require('electron')
const path = require('path')
const { spawn, execFile } = require('child_process')
const fs = require('fs')
const url = require('url')

let mainWindow
let backendProcess

// 注册自定义协议（用于加载本地文件，解决 ES modules CORS 问题）
function registerLocalProtocol() {
  protocol.registerFileProtocol('app', (request, callback) => {
    const urlPath = request.url.replace('app://', '')
    const decodedPath = decodeURIComponent(urlPath)
    const filePath = path.join(app.getAppPath(), 'dist', decodedPath)
    callback({ path: filePath })
  })
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: app.isPackaged ? false : true  // 打包后禁用 webSecurity 以支持本地 ES modules
    },
    title: '智慧物流与供应链仿真系统',
    icon: path.join(__dirname, '../public/icon.png')
  })

  // 开发模式加载本地服务器，生产模式加载打包文件
  if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    // 打包后加载 - 使用 __dirname 相对路径
    // __dirname 在 asar 包内指向 electron 目录，所以需要向上一级找 dist
    const indexPath = path.join(__dirname, '..', 'dist', 'index.html')

    console.log('Loading index.html from:', indexPath)

    mainWindow.loadFile(indexPath)
  }

  // 监听页面加载失败
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error('Page load failed:', errorCode, errorDescription)
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

// 启动Python后端
function startBackend() {
  if (app.isPackaged) {
    // 生产模式：启动打包后的 backend.exe
    const backendDir = path.join(process.resourcesPath, 'backend')
    const backendExe = process.platform === 'win32'
      ? path.join(backendDir, 'backend.exe')
      : path.join(backendDir, 'backend')

    // 确保数据库目录存在
    const dbDir = path.join(process.resourcesPath, 'database')
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true })
    }

    console.log('=== Backend startup ===')
    console.log('Backend exe:', backendExe)
    console.log('Backend dir:', backendDir)
    console.log('Database dir:', dbDir)
    console.log('Exe exists:', fs.existsSync(backendExe))

    // 列出 backend 目录内容
    try {
      const files = fs.readdirSync(backendDir)
      console.log('Backend dir contents:', files.slice(0, 10))
    } catch (e) {
      console.error('Cannot read backend dir:', e.message)
    }

    // 使用 spawn 替代 execFile，更可靠
    backendProcess = spawn(backendExe, [], {
      cwd: backendDir,
      env: {
        ...process.env,
        DATABASE_PATH: path.join(dbDir, 'simulation.db')
      },
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: false,  // 显示控制台窗口便于调试
      detached: false
    })

    backendProcess.on('error', (error) => {
      console.error('Backend spawn error:', error)
    })

    backendProcess.on('exit', (code, signal) => {
      console.log('Backend exited with code:', code, 'signal:', signal)
    })

    backendProcess.stdout?.on('data', (data) => {
      console.log('Backend:', data.toString())
    })

    backendProcess.stderr?.on('data', (data) => {
      console.error('Backend Error:', data.toString())
    })
  } else {
    // 开发模式：直接用 Python 运行
    const backendPath = path.join(__dirname, '../backend')
    const pythonPath = process.platform === 'win32' ? 'python' : 'python3'

    backendProcess = spawn(pythonPath, ['main.py'], {
      cwd: backendPath,
      stdio: 'inherit'
    })

    backendProcess.on('error', (err) => {
      console.error('Failed to start backend:', err)
    })
  }
}

// 等待后端启动
function waitForBackend(retries = 30, interval = 500) {
  return new Promise((resolve, reject) => {
    const http = require('http')
    let attempts = 0

    const check = () => {
      attempts++
      const req = http.get('http://localhost:8000/api/v1/health', (res) => {
        if (res.statusCode === 200) {
          resolve()
        } else if (attempts < retries) {
          setTimeout(check, interval)
        } else {
          reject(new Error('Backend health check failed'))
        }
      })

      req.on('error', () => {
        if (attempts < retries) {
          setTimeout(check, interval)
        } else {
          reject(new Error('Backend not responding'))
        }
      })

      req.end()
    }

    check()
  })
}

app.whenReady().then(async () => {
  startBackend()

  try {
    await waitForBackend()
    createWindow()
  } catch (err) {
    console.error('Failed to start backend:', err)
    // 仍然创建窗口，但显示错误
    createWindow()
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (backendProcess) {
    // Windows 上需要 kill 整个进程树
    if (process.platform === 'win32') {
      const { exec } = require('child_process')
      exec(`taskkill /pid ${backendProcess.pid} /T /F`, (err) => {
        if (err) console.error('Failed to kill backend:', err)
      })
    } else {
      backendProcess.kill()
    }
  }
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('before-quit', () => {
  if (backendProcess) {
    if (process.platform === 'win32') {
      const { exec } = require('child_process')
      exec(`taskkill /pid ${backendProcess.pid} /T /F`)
    } else {
      backendProcess.kill()
    }
  }
})

// IPC处理：文件保存对话框
ipcMain.handle('save-file-dialog', async (event, options) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: options.title || '保存文件',
    defaultPath: options.defaultPath || 'export.xlsx',
    filters: options.filters || [
      { name: 'Excel文件', extensions: ['xlsx'] },
      { name: '所有文件', extensions: ['*'] }
    ]
  })
  return result
})

// IPC处理：文件打开对话框
ipcMain.handle('open-file-dialog', async (event, options) => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: options.title || '选择文件',
    filters: options.filters || [
      { name: 'Excel文件', extensions: ['xlsx'] },
      { name: '所有文件', extensions: ['*'] }
    ],
    properties: ['openFile']
  })
  return result
})
