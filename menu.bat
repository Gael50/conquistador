@echo off
title Conquistador (Beta) - Menu
:menu
cls
echo ==========================================
echo    CONQUISTADOR (BETA) - MENU
echo ==========================================
echo.
echo   1. Demarrer en mode developpement (dev)
echo   2. Demarrer le serveur multijoueur (si present)
echo   3. Ouvrir l'editeur de HUD (dev mode)
echo   4. Construire le projet (build production)
echo   5. Previsualiser le build
echo   6. Package portable (ZIP du build web)
echo   7. Build Electron portable (.exe dans dist_electron)
echo   8. Editeur de territoires (dev mode)
echo   9. Quitter
echo.
set /p choice=Votre choix :

if "%choice%"=="1" goto devMode
if "%choice%"=="2" goto multiplayerServer
if "%choice%"=="3" goto hudEditor
if "%choice%"=="4" goto buildProject
if "%choice%"=="5" goto previewProject
if "%choice%"=="6" goto portable
if "%choice%"=="7" goto electron
if "%choice%"=="8" goto territoryEditor
if "%choice%"=="9" goto exitScript

echo Choix invalide.
pause
goto menu

:devMode
echo Demarrage du mode developpement...
start cmd /k "cd /d %~dp0workspace\app\frontend && npm run dev"
goto end

:multiplayerServer
echo Demarrage du serveur multijoueur (s'il existe)...
if exist "%~dp0workspace\app\frontend\server.cjs" (
    start cmd /k "cd /d %~dp0workspace\app\frontend && node server.cjs"
) else (
    echo [INFO] Aucun server.cjs trouve. Le backend multijoueur n'est pas encore embarque dans cette build.
    pause
)
goto end

:hudEditor
echo Demarrage de l'editeur de HUD...
start cmd /k "cd /d %~dp0workspace\app\frontend && npm run dev"
timeout /t 3 /nobreak > nul
start "" "http://localhost:3000/editor"
goto end

:buildProject
echo Build production...
cd /d "%~dp0workspace\app\frontend"
call npm run build
if %errorlevel% neq 0 (
    echo [ERREUR] Build echoue.
    pause
)
cd /d "%~dp0"
goto end

:previewProject
echo Lancement du serveur de preview...
start cmd /k "cd /d %~dp0workspace\app\frontend && npm run preview"
goto end

:portable
echo ==========================================
echo    PACKAGE PORTABLE
echo ==========================================
echo.
echo Note : Conquistador est une application web (Vite + React).
echo Un vrai .exe natif necessiterait un wrapper desktop (Electron,
echo Tauri ou Neutralino). Cette option genere un paquet portable
echo pret a etre servi ou embarque dans un wrapper desktop ulterieur.
echo.
set /p doit=Continuer avec la generation d'un ZIP portable ? [O/N]
if /i not "%doit%"=="O" goto menu

echo.
echo [1/3] Build production...
cd /d "%~dp0workspace\app\frontend"
call npm run build
if %errorlevel% neq 0 (
    echo [ERREUR] Build echoue.
    cd /d "%~dp0"
    pause
    goto menu
)

echo.
echo [2/3] Preparation du dossier portable...
set PORTABLE_DIR=%~dp0portable
if exist "%PORTABLE_DIR%" rmdir /s /q "%PORTABLE_DIR%"
mkdir "%PORTABLE_DIR%"
xcopy /E /I /Y /Q "%~dp0workspace\app\frontend\dist" "%PORTABLE_DIR%\dist" > nul

rem Small readme explaining how to run the portable build
> "%PORTABLE_DIR%\LIRE-MOI.txt" echo CONQUISTADOR - Build portable
>> "%PORTABLE_DIR%\LIRE-MOI.txt" echo.
>> "%PORTABLE_DIR%\LIRE-MOI.txt" echo Ce dossier contient la version web statique du jeu.
>> "%PORTABLE_DIR%\LIRE-MOI.txt" echo.
>> "%PORTABLE_DIR%\LIRE-MOI.txt" echo Pour lancer : servez le contenu de ./dist avec un serveur HTTP
>> "%PORTABLE_DIR%\LIRE-MOI.txt" echo statique (par ex. "npx serve dist" ou "python -m http.server").
>> "%PORTABLE_DIR%\LIRE-MOI.txt" echo.
>> "%PORTABLE_DIR%\LIRE-MOI.txt" echo Pour un vrai .exe natif : empaqueter ce dossier avec Electron,
>> "%PORTABLE_DIR%\LIRE-MOI.txt" echo Tauri ou Neutralino. Ces outils ne sont pas integres a cette
>> "%PORTABLE_DIR%\LIRE-MOI.txt" echo version ; ils requierent une installation separee.

echo.
echo [3/3] Archive ZIP (via PowerShell)...
powershell -NoProfile -Command "Compress-Archive -Path '%PORTABLE_DIR%\*' -DestinationPath '%~dp0Conquistador-portable.zip' -Force"
if %errorlevel% neq 0 (
    echo [ERREUR] Compression ZIP echouee.
) else (
    echo.
    echo ==========================================
    echo  OK : package portable genere
    echo  -^> %~dp0Conquistador-portable.zip
    echo  -^> %PORTABLE_DIR%
    echo ==========================================
    echo.
    echo NOTE : pour un .exe natif, ajouter ulterieurement un wrapper
    echo desktop (Electron / Tauri / Neutralino). La presente option
    echo est additive et n'altere ni npm run dev ni npm run build.
)

cd /d "%~dp0"
pause
goto menu

:electron
echo ==========================================
echo    BUILD ELECTRON PORTABLE (.exe)
echo ==========================================
echo.
echo Le build va : installer electron/electron-builder si absents,
echo puis construire le front et empaqueter un .exe portable
echo dans %~dp0dist_electron\.
echo.
set /p goit=Continuer ? [O/N]
if /i not "%goit%"=="O" goto menu
call "%~dp0build-electron-portable.bat"
goto menu

:territoryEditor
echo Demarrage de l'editeur de territoires...
start cmd /k "cd /d %~dp0workspace\app\frontend && npm run dev"
timeout /t 3 /nobreak > nul
start "" "http://localhost:3000/editor/territories"
goto end

:exitScript
exit /b 0

:end
pause
goto menu
