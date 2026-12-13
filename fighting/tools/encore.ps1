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
 cmd.exe /c tools\film.cmd encore
 if($LASTEXITCODE -ne 0){throw 'Replay capture failed'}
 Copy-Item -LiteralPath build/film/game.log -Destination build/tests/replay.log
}
if(!(Select-String -Path build/tests/replay.log -Pattern 'ENCORE 1560 frames, unchanged sortie result.')){throw 'Review state check failed'}
if((Get-Item build/tests/encore.f32).Length -ne 26*44100*8){throw 'Unexpected mix duration'}
ffmpeg -loglevel error -y -i build/tests/encore.mp4 -f f32le -ar 44100 -ac 2 -i build/tests/encore.f32 -c:v copy -af volume=2.3dB -c:a aac -b:a 320k -metadata 'title=PERIHELION | 近日点 | CHAIN REACTION' -metadata 'comment=In-game replay with programmed camera movement and custom audio mix. Planet and star maps by Solar System Scope · CC BY 4.0 · https://www.solarsystemscope.com/textures/ · Rendered and color graded in PERIHELION | Powered by Stability AI' -movflags +faststart build/tests/review.mp4
if($LASTEXITCODE -ne 0){throw 'Error multiplexing replay'}
ffmpeg -v error -xerror -i build/tests/review.mp4 -f null -
if($LASTEXITCODE -ne 0){throw 'Replay decode error'}
$raw=ffprobe -v error -show_entries stream=width,height,r_frame_rate,duration,nb_frames,codec_name,color_space -of json build/tests/review.mp4
$probed=ConvertFrom-Json -InputObject ($raw -join [Environment]::NewLine)
if (([int]$probed.streams[0].nb_frames -ne 1560) -or $probed.streams[1].codec_name -ne 'aac') {throw 'Unexpected replay format'}
$probed.streams|Format-Table
Copy-Item -LiteralPath build/tests/review.mp4 -Destination 'build/Perihelion-Replay.mp4'
