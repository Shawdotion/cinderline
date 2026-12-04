Add-Type -AssemblyName System.Speech
$ErrorActionPreference = 'Stop'
$folder = Join-Path $PSScriptRoot 'assets/radio'
$phrases = Get-Content -Raw -LiteralPath (Join-Path $folder 'phrases.json') | ConvertFrom-Json
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$format = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
$voices = @('Microsoft David Desktop','Microsoft Zira Desktop')
for ($v=0; $v -lt $voices.Count; $v++) {
 $s.SelectVoice($voices[$v]); $s.Rate = 1
 for ($i=0; $i -lt $phrases.Count; $i++) {
  $file = Join-Path $folder ('clip-'+$v+'-'+$i+'.wav')
  $s.SetOutputToWaveFile($file,$format)
  $s.Speak($phrases[$i].ToLowerInvariant())
  $s.SetOutputToNull()
 }
}
$s.Dispose()
