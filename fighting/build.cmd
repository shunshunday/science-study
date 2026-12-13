@echo off
setlocal
cd /d "%~dp0" || exit /b 1
set "mode=dev"
set "extra="
if /i "%~1"=="release" (
    set "mode=release"
    set "extra=/DPERIHELION_RELEASE"
) else if not "%~1"=="" if /i not "%~1"=="dev" (
    echo Usage: build.cmd [dev ^| release]
    exit /b 1
)

call tools\msvc.cmd || exit /b 1
call tools\dependencies.cmd || exit /b 1
set "out=build\%mode%"
set "obj=build\obj\%mode%"
for %%D in ("%out%\data" "%out%\licenses" "%obj%" "build\tests") do if not exist "%%~D" mkdir "%%~D" || exit /b 1

set "opts=/utf-8 /nologo /MT /O2 /fp:fast /Ivendor /Ivendor\glad\include /Ibuild\deps /Ibuild\deps\glfw-3.4.bin.WIN64\include /D_CRT_SECURE_NO_WARNINGS /DNOMINMAX /DWIN32_LEAN_AND_MEAN %extra%"
set "libraries=build\deps\glfw-3.4.bin.WIN64\lib-vc2022\glfw3_mt.lib user32.lib shell32.lib gdi32.lib opengl32.lib winmm.lib advapi32.lib ole32.lib"
rc /nologo /fo "%obj%\flight.res" src\flight.rc || exit /b 1
cl %opts% /c vendor\glad\src\gl.c /Fo"%obj%\gl.obj" || exit /b 1
cl %opts% /c src\media.cpp /Fo"%obj%\media.obj" || exit /b 1
cl %opts% /EHsc /std:c++20 /Zc:__cplusplus /c src\main.cpp /Fo"%obj%\main.obj" || exit /b 1
link /NOLOGO "%obj%\main.obj" "%obj%\flight.res" "%obj%\gl.obj" "%obj%\media.obj" %libraries% /OUT:"%out%\Perihelion.exe" /SUBSYSTEM:WINDOWS /ENTRY:mainCRTStartup /OPT:REF /OPT:ICF || exit /b 1

copy /y "data\*.*" "%out%\data\" >nul || exit /b 1
copy /y "licenses\*.*" "%out%\licenses\" >nul || exit /b 1
copy /y "LICENSE" "%out%\" >nul || exit /b 1
copy /y "NOTICE.txt" "%out%\" >nul || exit /b 1
copy /y "docs\controls-ja.txt" "%out%\" >nul || exit /b 1
echo Ready: %out%\Perihelion.exe
exit /b 0
