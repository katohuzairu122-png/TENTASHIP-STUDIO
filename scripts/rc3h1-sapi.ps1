# Local Windows System.Speech only. No cloud voices, no user-supplied PowerShell code.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
[Console]::InputEncoding = [Text.Encoding]::UTF8
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
$r = [Console]::In.ReadToEnd() | ConvertFrom-Json
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
  if ($r.operation -eq 'voices') {
    $v = @($s.GetInstalledVoices() | Where-Object {$_.Enabled} | ForEach-Object { @{id=$_.VoiceInfo.Name; locale=$_.VoiceInfo.Culture.TwoLetterISOLanguageName} })
    ConvertTo-Json -InputObject $v -Compress
  } elseif ($r.operation -eq 'speak') {
    $v = @($s.GetInstalledVoices() | Where-Object {$_.Enabled -and $_.VoiceInfo.Name -ceq $r.voice -and ($_.VoiceInfo.Culture.TwoLetterISOLanguageName -ceq $r.locale -or ($r.locale -eq 'tl' -and $_.VoiceInfo.Culture.TwoLetterISOLanguageName -eq 'fil'))})
    if ($v.Count -ne 1) { throw 'VOICE_UNAVAILABLE_FOR_LOCALE' }
    $s.SelectVoice($r.voice)
    $s.Rate = [Math]::Max(-10,[Math]::Min(10,[Math]::Round(($r.speed-160)/12)))
    $format = [System.Speech.AudioFormat.SpeechAudioFormatInfo]::new(22050, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
    $s.SetOutputToWaveFile($r.output, $format)
    $s.Speak([string]$r.text)
    $s.SetOutputToNull()
  } else { throw 'UNSUPPORTED_OPERATION' }
} finally { $s.Dispose() }
