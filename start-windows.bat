@echo off
cd /d "%~dp0"
echo Control Lab is starting at http://localhost:8000
echo Keep this window open. Press Ctrl+C to stop the server.
py -m http.server 8000 --bind 127.0.0.1
if errorlevel 1 python -m http.server 8000 --bind 127.0.0.1
