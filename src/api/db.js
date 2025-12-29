/**
 * 数据库API适配层
 * - Electron环境：使用IPC调用better-sqlite3
 * - 浏览器环境：返回模拟数据或错误提示
 */

const isElectron = !!(window.electronAPI?.db)

// 创建一个代理，在浏览器环境下返回空数据而不是报错
function createBrowserFallback() {
  const emptyResult = { success: true, data: { items: [], total: 0 } }
  const emptyStats = { success: true, data: {} }

  return new Proxy({}, {
    get(target, prop) {
      console.warn(`[DB API] 浏览器模式不支持 ${prop}，请运行 npm run electron:dev`)
      // 返回一个异步函数，返回空结果
      return async () => {
        if (prop.includes('Summary') || prop.includes('Statistics')) {
          return emptyStats
        }
        if (prop.includes('ById')) {
          return { success: true, data: null }
        }
        return emptyResult
      }
    }
  })
}

// 导出数据库API
export const dbAPI = isElectron ? window.electronAPI.db : createBrowserFallback()

// 导出环境检测
export const isElectronEnv = isElectron
