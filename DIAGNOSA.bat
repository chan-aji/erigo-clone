@echo off
cd /d "%~dp0"
set LOG=%~dp0diagnosa.txt
echo === ERIGO DIAGNOSA === > "%LOG%"
echo Waktu: %date% %time% >> "%LOG%"
echo. >> "%LOG%"
echo --- NODE --- >> "%LOG%"
if exist "C:\Program Files\nodejs\node.exe" (
  echo Ditemukan: C:\Program Files\nodejs\node.exe >> "%LOG%"
  "C:\Program Files\nodejs\node.exe" --version >> "%LOG%" 2>&1
) else (
  echo TIDAK ADA di C:\Program Files\nodejs\node.exe >> "%LOG%"
)
where node >> "%LOG%" 2>&1
echo. >> "%LOG%"
echo --- PORT 3000 --- >> "%LOG%"
netstat -ano | findstr :3000 >> "%LOG%" 2>&1
echo. >> "%LOG%"
echo --- MEMULAI SERVER --- >> "%LOG%"
start "ERIGO server" cmd /k call "%~dp0serve.bat"
timeout /t 4 /nobreak >nul
echo. >> "%LOG%"
echo --- TES HTTP --- >> "%LOG%"
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -Uri 'http://localhost:3000/' -UseBasicParsing -TimeoutSec 5; 'HTTP ' + $r.StatusCode + ' panjang=' + $r.Content.Length } catch { 'GAGAL: ' + $_.Exception.Message }" >> "%LOG%" 2>&1
echo. >> "%LOG%"
echo === SELESAI === >> "%LOG%"
type "%LOG%"
echo.
echo Log disimpan di: %LOG%
pause
