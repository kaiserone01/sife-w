echo Ubicacion Carpeta
cd /d %~dp0
@echo off
echo:
@echo on
pm2 start ecosystem.config.js --env production
PAUSE