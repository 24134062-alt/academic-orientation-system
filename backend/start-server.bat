@echo off
cls
echo ========================================
echo    AcadPath Backend Server Launcher
echo ========================================
echo.
echo Starting server at http://localhost:8000...
echo.
echo [!] Keep this window open while using the app
echo [!] Press Ctrl+C to stop the server
echo.
echo ========================================
echo.

cd /d "%~dp0"
python main_v2.py

echo.
echo Server stopped.
pause
