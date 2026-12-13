@echo off
rem Run with CALL so the x64 toolchain is available to the parent build script.
if /i "%VSCMD_ARG_TGT_ARCH%"=="x64" if defined VCToolsInstallDir exit /b 0
set "VSPATH="
set "VSWHERE=%ProgramFiles(x86)%\Microsoft Visual Studio\Installer\vswhere.exe"
if exist "%VSWHERE%" (
    for /f "usebackq tokens=*" %%I in (`"%VSWHERE%" -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath`) do set "VSPATH=%%I"
)
if not defined VSPATH set "VSPATH=%ProgramFiles%\Microsoft Visual Studio\2022\Community"
if not exist "%VSPATH%\VC\Auxiliary\Build\vcvars64.bat" (
    echo Install Visual Studio C++ Desktop Development or use an x64 Native Tools prompt.
    exit /b 1
)
call "%VSPATH%\VC\Auxiliary\Build\vcvars64.bat" >nul || exit /b 1
exit /b 0
