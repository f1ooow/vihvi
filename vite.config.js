import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// 自定义插件：修复 Electron 打包后白屏问题（仅在生产构建时生效）
function fixElectronBuild() {
  return {
    name: 'fix-electron-build',
    apply: 'build', // 仅在 build 时生效，不影响 dev 模式
    transformIndexHtml(html) {
      // 1. 移除 crossorigin 和 type="module"
      // 2. 把 script 从 head 移到 body 末尾
      let result = html
        .replace(/ crossorigin/g, '')
        .replace(/ type="module"/g, '')

      // 提取 head 中的 script 标签
      const scriptMatch = result.match(/<script[^>]*src="[^"]*\.js"[^>]*><\/script>/g)
      if (scriptMatch) {
        // 从 head 删除
        scriptMatch.forEach(script => {
          result = result.replace(script, '')
        })
        // 添加到 body 末尾，加 defer
        const deferScripts = scriptMatch.map(s => s.replace('<script', '<script defer')).join('\n  ')
        result = result.replace('</body>', `  ${deferScripts}\n</body>`)
      }

      return result
    }
  }
}

export default defineConfig({
  plugins: [vue(), fixElectronBuild()],
  base: './',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true
      }
    }
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // 禁用 crossorigin 属性，避免 file:// 协议下的 CORS 问题
    modulePreload: {
      polyfill: false
    },
    rollupOptions: {
      output: {
        // 不生成 crossorigin 属性
        format: 'iife',
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
        // 禁用代码分割，打成单文件避免模块加载问题
        manualChunks: undefined,
        inlineDynamicImports: true
      }
    }
  }
})
