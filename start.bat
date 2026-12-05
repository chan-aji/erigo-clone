@echo off
cd /d "%~dp0"
start "ERIGO server" cmd /k call "%~dp0serve.bat"
