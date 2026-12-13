@echo off
setlocal
cd /d "%~dp0.." || exit /b 1
if not exist "build\obj\dev\main.obj" (
    echo Run build.cmd first to create development objects.
    exit /b 1
)
call tools\msvc.cmd || exit /b 1
set "obj=build\obj\dev"
if not exist "build\film\data" mkdir "build\film\data" || exit /b 1
if not exist "build\tests" mkdir "build\tests" || exit /b 1
link /NOLOGO "%obj%\main.obj" "%obj%\gl.obj" "%obj%\media.obj" build\deps\glfw-3.4.bin.WIN64\lib-vc2022\glfw3_mt.lib user32.lib shell32.lib gdi32.lib opengl32.lib winmm.lib advapi32.lib ole32.lib /OUT:build\film\Studio.exe /SUBSYSTEM:CONSOLE /OPT:REF /OPT:ICF || exit /b 1
if /i "%~1"=="encore" (
    build\film\Studio.exe --encore 2560 1440
) else if /i "%~1"=="play" (
    build\film\Studio.exe --reel 2560 1440
) else (
    build\film\Studio.exe --film 3840 2160
)
exit /b %errorlevel%
