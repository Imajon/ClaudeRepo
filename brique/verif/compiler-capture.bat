@echo off
rem Compile capture.exe (captures d'ecran des jeux Berry) avec Visual Studio, comme verif.exe.
call "C:\Program Files\Microsoft Visual Studio\2022\Community\VC\Auxiliary\Build\vcvars64.bat" >nul
cd /d "%~dp0"
if not exist obj mkdir obj
cl /nologo /O2 /I..\..\c3-berry\src\berry\src capture.c ..\..\c3-berry\src\berry\src\*.c /Fe:capture.exe /Fo:obj\
