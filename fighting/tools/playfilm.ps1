param([switch]$OnlyMix)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
foreach ($dir in 'build/film/data','build/tests') {
 New-Item -ItemType Directory -Path $dir -Force | Out-Null
}
if(!$OnlyMix){
 Get-ChildItem -LiteralPath data -File | ForEach-Object {
  $f=Join-Path "build/film/data" $_.Name
  if(!(Test-Path -LiteralPath $f) -or (Get-FileHash -LiteralPath $f).Hash -ne (Get-FileHash -LiteralPath $_.FullName).Hash){
   Copy-Item -LiteralPath $_.FullName -Destination $f
  }
 }
 cmd.exe /c tools\film.cmd play
 if ($LASTEXITCODE -ne 0) {throw 'Error during demonstration capture'}
 Copy-Item -LiteralPath build/film/game.log -Destination build/tests/gameplay.log
}
$last=Get-Content build/tests/gameplay.log | Select-String -Pattern '^UNCUT (\d+) frames, ([0-9.]+) sec, AI 204 phase 5' | Select-Object -First 1
if(!$last){throw 'Unexpected demonstration outcome'}
$count=[int]$last.Matches[0].Groups[1].Value
if ((Get-Item build/tests/play.f32).Length -ne $count*735*8){throw 'Gameplay mix duration mismatch'}
$measure=ffmpeg -hide_banner -f f32le -ar 44100 -ac 2 -i build/tests/play.f32 -af loudnorm=I=-16:TP=-1.7:LRA=12:print_format=json -f null - 2>&1
$rawStats=($measure|ForEach-Object {$_.ToString()}) -join "`n"
$begin=$rawStats.LastIndexOf('{')
$end=$rawStats.LastIndexOf('}')
if($begin -lt 0 -or $end -le $begin -or $LASTEXITCODE -ne 0){throw 'No audio loudness data'}
$info=$rawStats.Substring($begin,$end-$begin+1)|ConvertFrom-Json
$gain=[Math]::Round([Math]::Min(-16.0-[double]$info.input_i,-1.7-[double]$info.input_tp),2)
Write-Output "Source LUFS $($info.input_i)  Peak $($info.input_tp)  Gain $gain dB"
ffmpeg -loglevel error -y -i build/tests/gameplay.mp4 -f f32le -ar 44100 -ac 2 -i build/tests/play.f32 -c:v copy -af "volume=${gain}dB" -c:a aac -b:a 320k -metadata 'title=PERIHELION | 近日点 | BLUE HOUR' -metadata 'comment=Uncut first flight with automated inputs. Planet and star maps by Solar System Scope · CC BY 4.0 · https://www.solarsystemscope.com/textures/ · Rendered and color graded in PERIHELION | Powered by Stability AI' -movflags +faststart build/tests/BlueHour.mp4
if($LASTEXITCODE -ne 0) {throw 'Error multiplexing game'}
ffmpeg -v error -xerror -i build/tests/BlueHour.mp4 -f null -
if($LASTEXITCODE -ne 0) {throw 'Gameplay decode error'}
$raw=ffprobe -v error -show_entries stream=width,height,r_frame_rate,duration,nb_frames,codec_name,color_space -of json build/tests/BlueHour.mp4
$probed=ConvertFrom-Json -InputObject ($raw -join [Environment]::NewLine)
if (([int]$probed.streams[0].nb_frames -ne $count) -or $probed.streams[1].codec_name -ne 'aac') {throw 'Unexpected gameplay format'}
$probed.streams|Format-Table
Copy-Item -LiteralPath build/tests/BlueHour.mp4 -Destination "build/Perihelion-Blue-Hour.mp4"
