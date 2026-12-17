@echo off
title Cupkat - ligado
cd /d "%~dp0"

echo.
echo  ===  Cupkat  ===
echo.

docker info >nul 2>&1
if errorlevel 1 (
  echo  O Docker Desktop esta fechado.
  echo  Abra o Docker Desktop, espere aparecer "Engine running"
  echo  e de dois cliques neste arquivo de novo.
  echo.
  pause
  exit /b
)

echo  Desligando versoes antigas do site que ainda estejam abertas...
docker compose stop frontend >nul 2>&1
for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":4200 " ^| findstr "LISTENING"') do taskkill /PID %%p /F >nul 2>&1

echo  1/2  Ligando o banco e o backend no Docker...
echo       (se o backend mudou, ele e montado de novo: a 1a vez demora uns minutos)
docker compose up -d --build db backend
if errorlevel 1 (
  echo.
  echo  Algo deu errado ao ligar o Docker. Tire um print desta janela.
  pause
  exit /b
)

echo.
echo  2/2  Ligando o site... o navegador abre sozinho em alguns segundos.
echo  Para desligar o site: feche esta janela.
echo.
cd frontend
call npm start -- --open
pause
