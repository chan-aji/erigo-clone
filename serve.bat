@echo off
cd /d "%~dp0"
set OPEN_BROWSER=1
"C:\Program Files\nodejs\node.exe" server.js
echo.
echo Server berhenti. Tekan tombol apa saja untuk menutup jendela ini.
pause >nul
