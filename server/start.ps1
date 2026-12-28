# The Last Furrow: starts the game server on this PC and tells the game where to find it.
$ErrorActionPreference = 'Continue'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $here
$log = Join-Path $here 'log.txt'
function Say($t) { $l = '{0}  {1}' -f (Get-Date -Format 'HH:mm:ss'), $t; Write-Host $l; Add-Content -LiteralPath $log -Value $l -Encoding UTF8 }
function Find($name, $more) { $c = Get-Command $name -ErrorAction SilentlyContinue; if ($c) { return $c.Source }; foreach ($m in $more) { if (Test-Path -LiteralPath $m) { return $m } }; return $null }
Set-Content -LiteralPath $log -Value '' -Encoding UTF8
$Host.UI.RawUI.WindowTitle = 'The Last Furrow server (keep this window open)'

$exe = Join-Path $here 'server.exe'
# close what an earlier window of this same server left behind (nothing else is touched)
Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object { $_.ProcessId -ne $PID -and ( ($_.Name -eq 'server.exe' -and $_.ExecutablePath -eq $exe) -or ($_.Name -in 'cloudflared.exe', 'ssh.exe' -and $_.CommandLine -like '*127.0.0.1:8787*') -or ($_.Name -like 'powershell*' -and $_.CommandLine -like ('*' + $here + '*start.ps1*')) ) } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
Start-Sleep 1
if (-not (Test-Path $exe) -or (Get-Item $exe).LastWriteTime -lt (Get-Item 'server.rs').LastWriteTime) {
  $rustc = Find 'rustc' @("$env:USERPROFILE\.cargo\bin\rustc.exe")
  if (-not $rustc) { Say 'STOP: Rust was not found on this PC.'; Read-Host 'Press Enter'; exit 1 }
  Say 'Building the server, one time only...'
  & $rustc -O --edition 2021 server.rs -o server.exe 2>&1 | ForEach-Object { Add-Content -LiteralPath $log -Value "$_" }
  if (-not (Test-Path $exe)) { Say 'STOP: the build failed. See log.txt'; Read-Host 'Press Enter'; exit 1 }
  Say 'BUILD OK'
}
$cf = Find 'cloudflared' @("${env:ProgramFiles(x86)}\cloudflared\cloudflared.exe", "$env:ProgramFiles\cloudflared\cloudflared.exe", "$env:LOCALAPPDATA\Microsoft\WinGet\Links\cloudflared.exe", "$env:USERPROFILE\Documents\qchain\cloudflared.exe")
$ssh = Find 'ssh' @("$env:SystemRoot\System32\OpenSSH\ssh.exe", "$env:ProgramFiles\Git\usr\bin\ssh.exe")
if (-not $cf -and -not $ssh) { Say 'STOP: neither cloudflared nor ssh was found on this PC.'; Read-Host 'Press Enter'; exit 1 }
$git = Find 'git' @("$env:ProgramFiles\Git\cmd\git.exe")
if (-not $git) { Say 'STOP: Git was not found on this PC.'; Read-Host 'Press Enter'; exit 1 }

# the PC does not go to sleep by itself while this window is open
Add-Type -Namespace Furrow -Name Awake -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);' -ErrorAction SilentlyContinue
try { [void][Furrow.Awake]::SetThreadExecutionState([uint32]2147483649) } catch { }

function Test-Url($u) { try { return (Invoke-WebRequest -UseBasicParsing -Uri "$u/api/ok" -TimeoutSec 8).Content -match 'last furrow' } catch { return $false } }
function Start-Server { if (Test-Url 'http://127.0.0.1:8787') { return $null }; $p = Start-Process -FilePath $exe -WorkingDirectory $here -PassThru -WindowStyle Hidden; Start-Sleep 1; return $p }
$repo = 'https://github.com/alishaikh909090/the-last-furrow.git'
$w = Join-Path $here 'address'
# localhost.run changes its address every few minutes and prints the new one: the last one printed is the right one
function Newest { $m = Select-String -LiteralPath (Join-Path $here 'tunnel-out.log'), (Join-Path $here 'tunnel.log') -Pattern 'tunneled with tls termination, (https://([a-z0-9-]+\.)+lhr\.life)' -ErrorAction SilentlyContinue | Select-Object -Last 1; if ($m) { return $m.Matches[0].Groups[1].Value } else { return '' } }
# writes the address down; the push runs on its own, so a sign-in window never stops the server
function Publish($u) {
  if (-not (Test-Path (Join-Path $w '.git'))) { & $git clone -q --branch server --single-branch $repo $w 2>&1 | Out-Null }
  if (-not (Test-Path (Join-Path $w '.git'))) { Say 'Could not download the address file from GitHub'; return $null }
  & $git -C $w fetch -q origin server 2>&1 | Out-Null
  & $git -C $w reset -q --hard origin/server 2>&1 | Out-Null
  [IO.File]::WriteAllText((Join-Path $w 'server.json'), "{`"url`":`"$u`"}`n")
  & $git -C $w add server.json 2>&1 | Out-Null
  & $git -C $w -c user.name=alishaikh909090 -c user.email=alishaikh909090@users.noreply.github.com commit -qm 'Server address' 2>&1 | Out-Null
  $q = Start-Process -FilePath $git -ArgumentList '-C', ('"' + $w + '"'), 'push', '-q', 'origin', 'HEAD:server' -PassThru -NoNewWindow -RedirectStandardError (Join-Path $here 'push.log')
  $null = $q.Handle
  return $q
}

$srv = Start-Server; $tun = $null; $url = ''; $done = $false; $bad = 0; $push = $null; $next = Get-Date; $n = 0
if (Test-Url 'http://127.0.0.1:8787') { Say 'SERVER OK' } else { Say 'STOP: the server did not start.'; Read-Host 'Press Enter'; exit 1 }
try {
  while ($true) {
    if (-not (Test-Url 'http://127.0.0.1:8787')) { Say 'Starting the server again'; $srv = Start-Server }
    if (-not $tun -or $tun.HasExited -or $bad -ge 4) {
      if ($tun -and -not $tun.HasExited) { Stop-Process -Id $tun.Id -Force -ErrorAction SilentlyContinue }
      $url = ''; $bad = 0; $done = $false; $n++; $tl = Join-Path $here 'tunnel.log'; Start-Sleep 1; Remove-Item -LiteralPath $tl -ErrorAction SilentlyContinue
      $to = Join-Path $here 'tunnel-out.log'
      # two free tunnels take turns: when one of the companies has a bad day, the other is used
      $viaSsh = $ssh -and (-not $cf -or $n % 2 -eq 1)
      if ($viaSsh) {
        Say 'Opening the tunnel (localhost.run)...'
        $tun = Start-Process -FilePath $ssh -ArgumentList '-T', '-o', 'StrictHostKeyChecking=accept-new', '-o', 'UserKnownHostsFile=known_hosts.txt', '-o', 'ServerAliveInterval=25', '-o', 'ServerAliveCountMax=3', '-o', 'ExitOnForwardFailure=yes', '-o', 'BatchMode=yes', '-R', '80:127.0.0.1:8787', 'nokey@localhost.run' -PassThru -WindowStyle Hidden -WorkingDirectory $here -RedirectStandardError $tl -RedirectStandardOutput $to
      } else {
        Say 'Opening the tunnel (Cloudflare)...'
        $tun = Start-Process -FilePath $cf -ArgumentList 'tunnel', '--no-autoupdate', '--url', 'http://127.0.0.1:8787' -PassThru -WindowStyle Hidden -RedirectStandardError $tl -RedirectStandardOutput $to
      }
      for ($i = 0; $i -lt 40 -and -not $url; $i++) { Start-Sleep 1; $m = Select-String -LiteralPath $tl, $to -Pattern 'https://([a-z0-9-]+\.)+(trycloudflare\.com|lhr\.life)' -ErrorAction SilentlyContinue | Where-Object { $_.Matches[0].Value -ne 'https://api.trycloudflare.com' } | Select-Object -First 1; if ($m) { $url = $m.Matches[0].Value } }
      if (-not $url) { Get-Content -LiteralPath $tl, $to -ErrorAction SilentlyContinue | Select-Object -Last 40 | Set-Content -LiteralPath (Join-Path $here 'last-fail.log'); Say 'No address came. Trying the other one'; Stop-Process -Id $tun.Id -Force -ErrorAction SilentlyContinue; $tun = $null; Start-Sleep 15; continue }
      Start-Sleep 6; $ok = $false; $sent = ''; $push = $null; $tick = 0
      for ($i = 0; $i -lt 4 -and -not $ok; $i++) { if ($viaSsh) { $c = Newest; if ($c) { $url = $c } }; $ok = Test-Url $url; if (-not $ok) { Start-Sleep 15; Clear-DnsClientCache -ErrorAction SilentlyContinue } }
      if (-not $ok) { Say "The tunnel $url does not answer. Opening another"; $bad = 9; continue }
      Say "TUNNEL OK $url"; $next = Get-Date
    }
    if ($viaSsh) { $c = Newest; if ($c -and $c -ne $url) { $url = $c; $done = $false; $bad = 0; $next = Get-Date; Say "New address $url" } }
    if (-not $done) {
      if ($push -and $push.HasExited -and $sent -eq $url -and $push.ExitCode -eq 0) { $done = $true; $push = $null; Say 'ADDRESS OK. The game is online. Keep this window open.' }
      elseif ($push -and -not $push.HasExited -and (Get-Date) -lt $next.AddMinutes(4)) { }
      elseif ((Get-Date) -ge $next) {
        if ($push) { if (-not $push.HasExited) { Stop-Process -Id $push.Id -Force -ErrorAction SilentlyContinue } elseif ($sent -eq $url) { Say 'GitHub did not take the address. If a GitHub window opens, please sign in' } }
        $sent = $url; $push = Publish $url; $next = (Get-Date).AddSeconds(30)
      }
    }
    Start-Sleep 5; $tick++
    if ($tick % 5 -eq 0) { if (Test-Url $url) { $bad = 0 } else { $bad++; if ($bad -ge 2) { Say "No answer through the tunnel ($bad)" }; Clear-DnsClientCache -ErrorAction SilentlyContinue } }
  }
} finally {
  if ($tun -and -not $tun.HasExited) { Stop-Process -Id $tun.Id -Force -ErrorAction SilentlyContinue }
  if ($srv -and -not $srv.HasExited) { Stop-Process -Id $srv.Id -Force -ErrorAction SilentlyContinue }
}
