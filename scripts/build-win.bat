@echo off
chcp 65001 >nul
echo ========================================
echo 智慧物流与供应链仿真系统 - Windows 打包脚本
echo ========================================
echo.

:: 检查 Node.js
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [错误] 未找到 Node.js，请先安装 Node.js
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

:: 检查 Python
where python >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [错误] 未找到 Python，请先安装 Python 3.9+
    echo 下载地址: https://www.python.org/
    pause
    exit /b 1
)

echo [1/6] 安装前端依赖...
call npm install
if %ERRORLEVEL% neq 0 (
    echo [错误] npm install 失败
    pause
    exit /b 1
)

echo.
echo [2/6] 安装 Python 后端依赖...
cd backend
pip install -r requirements.txt
pip install pyinstaller Pillow
if %ERRORLEVEL% neq 0 (
    echo [错误] pip install 失败
    cd ..
    pause
    exit /b 1
)
cd ..

echo.
echo [3/6] 生成应用图标...
python scripts/generate_icon.py
if %ERRORLEVEL% neq 0 (
    echo [警告] 图标生成失败，将使用默认图标
)

echo.
echo [4/6] 打包 Python 后端为 exe...
cd backend
pyinstaller backend.spec --clean --noconfirm
if %ERRORLEVEL% neq 0 (
    echo [错误] PyInstaller 打包失败
    cd ..
    pause
    exit /b 1
)
cd ..

echo.
echo [5/6] 构建前端...
call npm run build
if %ERRORLEVEL% neq 0 (
    echo [错误] 前端构建失败
    pause
    exit /b 1
)

echo.
echo [6/6] 打包 Electron 应用...
call npx electron-builder --win
if %ERRORLEVEL% neq 0 (
    echo [错误] Electron 打包失败
    pause
    exit /b 1
)

echo.
echo ========================================
echo 打包完成！
echo 安装包位置: dist_electron\
echo ========================================
echo.

:: 打开输出目录
explorer dist_electron

pause
