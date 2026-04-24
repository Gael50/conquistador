@echo off
title Conquistador - Build Electron Portable
setlocal EnableDelayedExpansion

echo ==========================================
echo   CONQUISTADOR - BUILD ELECTRON PORTABLE
echo ==========================================
echo.

cd /d "%~dp0workspace\app\frontend"

rem --- 1/4 : installer les outils Electron si absents ---
if not exist "node_modules\electron" (
    echo [1/4] Electron absent, installation...
    call npm install electron electron-builder cross-env express socket.io --save-optional
    if %errorlevel% neq 0 (
        echo [ERREUR] Installation des outils Electron echouee.
        cd /d "%~dp0"
        pause
        exit /b 1
    )
) else (
    echo [1/4] Electron deja installe. OK.
)

rem --- 2/4 : build web production (variant Electron avec base relative) ---
echo.
echo [2/4] Build production (variante Electron, paths relatifs)...
call npm run build:electron
if %errorlevel% neq 0 (
    echo [ERREUR] Build web echoue.
    cd /d "%~dp0"
    pause
    exit /b 1
)

rem --- 3/4 : electron-builder portable ---
echo.
echo [3/4] Packaging Electron portable...
call npx electron-builder --win portable --config electron-builder.json
if %errorlevel% neq 0 (
    echo [ERREUR] Electron-builder echoue.
    cd /d "%~dp0"
    pause
    exit /b 1
)

rem --- 4/4 : rapport final ---
echo.
echo ==========================================
echo   OK : package portable genere
echo ==========================================
if exist "%~dp0dist_electron" (
    echo.
    echo Contenu de %~dp0dist_electron :
    dir /b "%~dp0dist_electron"
    echo.
    echo Le .exe portable se trouve dans :
    echo   %~dp0dist_electron\
    echo.
) else (
    echo [WARN] Dossier dist_electron introuvable au chemin attendu.
    echo Verifier electron-builder.json (clef directories.output).
)

cd /d "%~dp0"
echo.
pause
endlocal
