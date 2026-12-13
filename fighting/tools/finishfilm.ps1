$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
foreach ($dir in 'build/film/data','build/tests') {
 New-Item -ItemType Directory -Path $dir -Force | Out-Null
}
Get-ChildItem -LiteralPath data -File | ForEach-Object {
 $f=Join-Path "build/film/data" $_.Name
 if(!(Test-Path -LiteralPath $f) -or (Get-FileHash -LiteralPath $f).Hash -ne (Get-FileHash -LiteralPath $_.FullName).Hash){
  Copy-Item -LiteralPath $_.FullName -Destination $f
 }
}
cmd.exe /c tools\film.cmd
if ($LASTEXITCODE -ne 0) {throw 'Failed to render film'}
if ((Get-Item build/tests/mix.f32).Length -ne (48*44100*8)){throw 'Unexpected mix duration'}
ffmpeg -loglevel error -y -i build/tests/film.mp4 -f f32le -ar 44100 -ac 2 -i build/tests/mix.f32 -c:v copy -c:a aac -b:a 320k -metadata 'title=PERIHELION | 近日点' -metadata 'comment=Planet and star maps by Solar System Scope · CC BY 4.0 · https://www.solarsystemscope.com/textures/ · Rendered and color graded in PERIHELION | Powered by Stability AI' -movflags +faststart build/tests/master4K.mp4
if ($LASTEXITCODE -ne 0) {throw 'Failed to mux'}
ffmpeg -loglevel error -y -i build/tests/master4K.mp4 -vf scale=1920:1080:flags=lanczos -c:v h264_nvenc -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -preset p6 -tune hq -rc vbr -b:v 0 -cq 18 -maxrate 22M -bufsize 44M -g 120 -c:a copy -movflags +faststart build/tests/masterHD.mp4
if ($LASTEXITCODE -ne 0) {throw 'Failed to encode HD'}
foreach($variant in '4K','HD') {
 $file="build/tests/master$variant.mp4"
 ffmpeg -v error -xerror -i $file -f null -
 if($LASTEXITCODE -ne 0) {throw 'Decode error'}
 $raw = ffprobe -v error -show_entries stream=width,height,r_frame_rate,duration,nb_frames,codec_name -of json $file
 $obj = ConvertFrom-Json -InputObject ($raw -join [Environment]::NewLine)
 if ($obj.streams[0].nb_frames -ne '2880' -or $obj.streams[1].codec_name -ne 'aac') {throw 'Unexpected output format'}
 $obj.streams|Format-Table
 Copy-Item -LiteralPath $file -Destination "build/Perihelion-Trailer-$variant.mp4"
}
