$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$voice=New-Object System.Speech.Synthesis.SpeechSynthesizer
$voice.SelectVoice('Microsoft Zira Desktop')
$voice.Rate=-2
$format=[System.Speech.AudioFormat.SpeechAudioFormatInfo]::new(22050,[System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen,[System.Speech.AudioFormat.AudioChannel]::Mono)
$lines=[ordered]@{
age='How old are you? Pick your age to start playing!'
buddy='Choose your buddy! Add a nickname if you like.'
story="Hi! I'm Pip! I followed a shiny bubble, and a big wave swept me away! Can you pop the letter bubbles and help me find my way home?"
again="Let's swim again! Tap level six!"
home='We made it home! Thank you!'
case='Look for big and little letters!'
last='Just one more bubble!'
oops='Oops! Try again!'
score='You earned'
}
$i=1
foreach($line in @('Start at the beach!', 'We made it to the palms!', 'Can you hear the waterfall?', 'We found treasure!', 'That light is guiding us!', "There's my little house!")){
$lines["map$i"]="$line Tap level $i!"
$i++
}
$i=1
foreach($line in @('You found Palm Island!','Look how far we swam!',"We're halfway home!",'I see the lighthouse!','One more swim to my house!',"I'm home! Thank you for bringing me home! Let's do a happy dance!")){
$lines["win$i"]="Congratulations! $line"
$i++
}
4..8|ForEach-Object {$lines["age$_"]="$_!"}
5..25|ForEach-Object {$lines["score$_"]="You earned $_ stars!"}
65..90|ForEach-Object {$letter=[char]$_;$lines["letter$letter"]="Pop the bubbles with the letter $letter!"}

$pcm=New-Object IO.MemoryStream
$cues=[ordered]@{}
try {
 foreach($key in $lines.Keys){
   $clip=New-Object IO.MemoryStream
   $voice.SetOutputToAudioStream($clip,$format)
   $voice.Speak($lines[$key])
   $voice.SetOutputToNull()
   $bytes=$clip.ToArray()
   $clip.Dispose()
   if($bytes.Length -lt 1000){throw "Missing voice clip $key"}
   $cues[$key]=@(($pcm.Length/44100),($bytes.Length/44100))
   $pcm.Write($bytes,0,$bytes.Length)
   $pcm.Write((New-Object byte[] 4410),0,4410)
 }
 $wave=New-Object IO.MemoryStream
 $writer=New-Object IO.BinaryWriter($wave)
 $writer.Write([Text.Encoding]::ASCII.GetBytes('RIFF'))
 $writer.Write([int]($pcm.Length+36))
 $writer.Write([Text.Encoding]::ASCII.GetBytes('WAVEfmt '))
 $writer.Write([int]16)
 $writer.Write([int16]1)
 $writer.Write([int16]1)
 $writer.Write([int]22050)
 $writer.Write([int]44100)
 $writer.Write([int16]2)
 $writer.Write([int16]16)
 $writer.Write([Text.Encoding]::ASCII.GetBytes('data'))
 $writer.Write([int]$pcm.Length)
 $pcm.WriteTo($wave)
 $data=@{audio=[Convert]::ToBase64String($wave.ToArray());cues=$cues}|ConvertTo-Json -Depth 4 -Compress
 [IO.File]::WriteAllText((Join-Path $PSScriptRoot '../assets\pip.js'),"window.pipGuide=$data;",[Text.Encoding]::ASCII)
 Write-Output "Saved $($cues.Count) Pip clips."
} finally {
 $pcm.Dispose()
 $voice.Dispose()
}
