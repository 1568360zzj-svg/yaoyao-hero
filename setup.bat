@echo off
echo ========================================
echo 英雄摇一摇 - 项目初始化脚本
echo ========================================
echo.

echo [1/5] 安装依赖...
call npm install
if %errorlevel% neq 0 (
    echo 依赖安装失败，请检查网络连接
    pause
    exit /b 1
)
echo 依赖安装完成！
echo.

echo [2/5] 转换配置表...
call npm run config:convert
if %errorlevel% neq 0 (
    echo 配置转换失败
    pause
    exit /b 1
)
echo 配置转换完成！
echo.

echo [3/5] 优化美术资源...
call npm run assets:optimize
if %errorlevel% neq 0 (
    echo 资源优化失败
    pause
    exit /b 1
)
echo 资源优化完成！
echo.

echo [4/5] 生成文档...
call npm run docs:generate
if %errorlevel% neq 0 (
    echo 文档生成失败
    pause
    exit /b 1
)
echo 文档生成完成！
echo.

echo [5/5] 启动开发服务器...
echo.
echo 项目初始化完成！
echo.
echo 开发服务器即将启动...
echo 请在浏览器中访问: http://localhost:3000
echo.
echo 按任意键启动开发服务器...
pause >nul

call npm run dev