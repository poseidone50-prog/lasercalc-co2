@echo off
title Pubblica LaserCalc CO2 Online su Vercel
cd /d "%~dp0"
set NODE_OPTIONS=--use-system-ca

echo =====================================================
echo   Pubblicazione Online su Vercel - LaserCalc CO2
echo =====================================================
echo.
vercel whoami >nul 2>&1
if errorlevel 1 (
  echo Eseguo accesso a Vercel (si aprira il browser per confermare)...
  call vercel login
)

echo.
echo Pubblicazione in produzione su Vercel...
call vercel --prod --yes
echo.
echo Fatto! Copia il link "Production: https://..." qui sopra e aprilo da qualsiasi PC o smartphone!
pause
