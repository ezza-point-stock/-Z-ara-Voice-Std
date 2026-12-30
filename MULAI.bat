@echo off
setlocal
cd /d "%~dp0"
set "PYTHONUTF8=1"
if "%~1"=="" goto fresh
set "SAM_HOME=%~f1"
if not exist "%SAM_HOME%\runtime\python.exe" goto missing
if not exist "%SAM_HOME%\models\super\onnx\vocoder.onnx" goto missing
set "SAM_DATA=%CD%\data"
"%SAM_HOME%\runtime\python.exe" -B -X utf8 "%CD%\app\server.py"
if errorlevel 1 pause
exit /b
:fresh
if not exist ".venv\Scripts\python.exe" goto missing
".venv\Scripts\python.exe" setup_super.py --verify || goto missing
".venv\Scripts\python.exe" -B app\server.py
if errorlevel 1 pause
exit /b
:missing
echo Baca README.md untuk menyiapkan model atau memasukkan lokasi instalasi 1.5.
pause
exit /b 1
