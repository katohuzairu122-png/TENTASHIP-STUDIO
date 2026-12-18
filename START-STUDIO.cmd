@echo off
cd /d "%~dp0"
echo TIDCS v1.0.0-RC2
echo Open http://127.0.0.1:4173 in your browser after the server starts.
node preview/server.mjs
pause
