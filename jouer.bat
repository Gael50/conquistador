@echo off
title Conquistador (Beta) - Lanceur
echo ==========================================
echo    CONQUISTADOR (BETA) - LANCEUR
echo ==========================================
echo.
echo [1/2] Navigation vers le repertoire frontend...
cd /d "%~dp0workspace\app\frontend"
echo [2/2] Lancement du serveur de developpement...
echo.
npm run dev
if %errorlevel% neq 0 (
    echo.
    echo [ERREUR] Le serveur n'a pas pu demarrer.
    echo Verifiez que Node.js est installe et lancez 'npm install' si necessaire.
    pause
)
