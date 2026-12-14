@echo off
rem Double-click to start SOC Lab on Windows. Close this window to stop it.
cd /d "%~dp0"
where py >nul 2>nul && (py -3 run_app.py & goto :end)
where python >nul 2>nul && (python run_app.py & goto :end)
echo Python 3 is not installed. Get it from https://www.python.org/downloads/
pause
:end
