@echo off
REM Build script to bypass PowerShell execution policy restrictions
node node_modules\vite\bin\vite.js build
if %ERRORLEVEL% NEQ 0 (
    echo Build failed with error code: %ERRORLEVEL%
    exit /b %ERRORLEVEL%
)
echo Build completed successfully!
