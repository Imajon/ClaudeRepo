@echo off
rem Depannage : moteur Berry pour un ESP32-WROOM (DevKit) relie par fils a la place du C3. Voir ../brique/notice-remplacement-wroom.html
rem Usage : compiler-wroom.bat COM5   (sans port : compile seulement)
set CLI="C:\Program Files\Arduino IDE\resources\app\lib\backend\resources\arduino-cli.exe"
set FQBN=esp32:esp32:esp32:PartitionScheme=huge_app
set BUILD=%TEMP%\c3-berry-wroom-build
cd /d "%~dp0"
set ARDUINO_DIRECTORIES_USER=%~dp0..\c3-tft-meatboy\libs
%CLI% compile --fqbn %FQBN% --build-path "%BUILD%" c3-berry.ino
if errorlevel 1 goto fin
if "%~1"=="" (
  echo Compile. Pour envoyer : compiler-wroom.bat COMx
  %CLI% board list
) else (
  %CLI% upload -p %1 --fqbn %FQBN% --input-dir "%BUILD%" c3-berry.ino
)
:fin
pause
