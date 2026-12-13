@echo off
setlocal
cd /d "%~dp0.." || exit /b 1
if not exist "build\cache" mkdir "build\cache" || exit /b 1
if not exist "build\deps" mkdir "build\deps" || exit /b 1

call :fetch glfw-3.4.zip https://github.com/glfw/glfw/releases/download/3.4/glfw-3.4.bin.WIN64.zip 54efa829400f2a0537f742b2b3bdd74e437bb4f2f048e4b7d3c5557d11a611e6 || exit /b 1
call :fetch glm-1.0.1.zip https://github.com/g-truc/glm/releases/download/1.0.1/glm-1.0.1-light.zip 9a995de4da09723bd33ef194e6b79818950e5a8f2e154792f02e4615277cfb8d || exit /b 1
call :fetch miniaudio-0.11.22.h https://raw.githubusercontent.com/mackron/miniaudio/0.11.22/miniaudio.h 9019743287e443c55e5737a7297f38e5e358561701d6db2d905afb114390c410 || exit /b 1

tar.exe -xf "build\cache\glfw-3.4.zip" -C "build\deps" glfw-3.4.bin.WIN64/include glfw-3.4.bin.WIN64/lib-vc2022/glfw3_mt.lib || exit /b 1
tar.exe -xf "build\cache\glm-1.0.1.zip" -C "build\deps" || exit /b 1
copy /y "build\cache\miniaudio-0.11.22.h" "build\deps\miniaudio.h" >nul || exit /b 1
exit /b 0

:fetch
set "artifact=build\cache\%~1"
if not exist "%artifact%" (
    echo Fetching %~1
    curl.exe -q --fail --location --silent --show-error --retry 2 --proto "=https" --proto-redir "=https" --output "%artifact%.part" "%~2" || exit /b 1
    set "artifact=build\cache\%~1.part"
)
powershell.exe -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; $sha=[Security.Cryptography.SHA256]::Create(); $file=[IO.File]::OpenRead($env:artifact); try { $actual=[BitConverter]::ToString($sha.ComputeHash($file)).Replace('-','') } finally { $file.Dispose(); $sha.Dispose() }; if ($actual -ne '%~3') { throw 'SHA-256 mismatch. Inspect the cached dependency before retrying.' }" || exit /b 1
if not exist "build\cache\%~1" move /y "%artifact%" "build\cache\%~1" >nul || exit /b 1
exit /b 0
