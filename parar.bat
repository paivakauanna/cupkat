@echo off
title Cupkat - desligando
cd /d "%~dp0"
echo.
echo  Desligando o banco e o backend...
docker compose stop
echo.
echo  Pronto, tudo desligado. Os dados do banco continuam guardados.
echo.
pause
